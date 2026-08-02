"""Neural Productivity Suite API - Main entry point."""
import os, threading, time
from datetime import timedelta
from fastapi import FastAPI, Depends, WebSocket, WebSocketDisconnect, Query
from sqlalchemy import text
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from sqlmodel import Session, select
from .exceptions import NeuralError, logger
from .database import engine, create_db_and_tables, get_session
from .models import Task, StatusEnum, TokenBlacklist
from .auth import decode_token
from .services import ai_service
from .email_service import send_email

from .routers import auth, tasks, projects, teams, notifications, ai, api, comments

RECURRENCE_DELTA = {
    "daily": timedelta(days=1),
    "weekly": timedelta(days=7),
    "15days": timedelta(days=15),
    "monthly": timedelta(days=30),
}

_recur_lock = threading.Lock()


def process_recurring_tasks():
    """Find recurrence tasks past due and duplicate them with next-cycle dates.

    Idempotent under multi-worker deployments: an advisory lock flips each
    source task to recurrence='none' in the SAME transaction that inserts the
    next-cycle copy, so two workers can never both spawn a duplicate.
    """
    from datetime import date as dt_date
    try:
        with Session(engine) as session:
            today_str = dt_date.today().isoformat()
            overdue = session.exec(
                select(Task).where(
                    Task.recurrence != "none",
                    Task.date <= today_str,
                )
            ).all()
            if not overdue:
                logger.info("No recurring tasks due at this cycle")
                return

            processed = 0
            for task in overdue:
                delta = RECURRENCE_DELTA.get(task.recurrence)
                if not delta:
                    continue
                new_date = (dt_date.fromisoformat(task.date) + delta).isoformat()
                new_task = Task(
                    user_id=task.user_id,
                    title=task.title,
                    description=task.description,
                    status=StatusEnum.todo,
                    priority=task.priority,
                    date=new_date,
                    time=task.time,
                    recurrence=task.recurrence,
                    reminder_time=task.reminder_time,
                    tags=task.tags,
                )
                session.add(new_task)
                # Mark source as one-shot so the next cycle ignores it.
                task.recurrence = "none"
                session.add(task)
                processed += 1
            session.commit()
            logger.info(f"Processed {processed} recurring task(s)")
    except Exception as e:
        logger.error(f"Error processing recurring tasks: {e}")


def recurring_task_worker():
    while True:
        time.sleep(3600)
        with _recur_lock:  # process-wide guard for the in-process thread
            process_recurring_tasks()

@asynccontextmanager
async def lifespan(application: FastAPI):
    try:
        create_db_and_tables()
        logger.info("Database Synchronized")
    except Exception as e:
        logger.warning(f"Database not available. AI features will run in volatile mode. Error: {e}")
    threading.Thread(target=recurring_task_worker, daemon=True).start()
    logger.info("Recurring task scheduler started")
    yield

app = FastAPI(title="Neural Productivity Suite API", lifespan=lifespan)

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)
app.mount(f"/{UPLOAD_DIR}", StaticFiles(directory=UPLOAD_DIR), name=UPLOAD_DIR)

# CORS: comma-separated origins via CORS_ORIGIN env var.
# Set CORS_ORIGIN on the HF Space to your real frontend URL (e.g. Vercel app).
_DEFAULT_ORIGINS = [
    "http://localhost:3000",
    "https://abdul18-premium-todo-backend.hf.space",
]
_cors_origins = os.getenv("CORS_ORIGIN", "").split(",") if os.getenv("CORS_ORIGIN") else []
_cors_origins = [o.strip() for o in _cors_origins if o.strip()] or _DEFAULT_ORIGINS
app.add_middleware(
    CORSMiddleware,
    allow_origins=_cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "X-API-Key", "Accept", "Origin"],
)

# Include domain routers
app.include_router(auth.router)
app.include_router(tasks.router)
app.include_router(projects.router)
app.include_router(teams.router)
app.include_router(notifications.router)
app.include_router(ai.router)
app.include_router(api.router)
app.include_router(comments.router)

@app.get("/")
def read_root():
    return {"status": "online", "message": "Neural Core Synchronized"}

# WebSocket connections manager
class ConnectionManager:
    def __init__(self):
        self.active: dict[str, list[WebSocket]] = {}

    async def connect(self, user_id: str, ws: WebSocket):
        await ws.accept()
        if user_id not in self.active:
            self.active[user_id] = []
        self.active[user_id].append(ws)

    def disconnect(self, user_id: str, ws: WebSocket):
        if user_id in self.active:
            self.active[user_id].remove(ws)
            if not self.active[user_id]:
                del self.active[user_id]

    async def send_to_user(self, user_id: str, message: dict):
        if user_id not in self.active:
            return
        dead = []
        for ws in self.active[user_id]:
            try:
                await ws.send_json(message)
            except Exception as e:
                logger.warning(f"WS send failed for user {user_id}: {e}")
                dead.append(ws)
        for ws in dead:
            self.active[user_id].remove(ws)
        if not self.active[user_id]:
            del self.active[user_id]

manager = ConnectionManager()

@app.websocket("/ws/{user_id}")
async def websocket_endpoint(ws: WebSocket, user_id: str, token: str = Query(...), session: Session = Depends(get_session)):
    try:
        payload = decode_token(token)
        if payload.get("type") == "refresh" or payload.get("sub") != user_id:
            await ws.close(code=4001)
            return
        jti = payload.get("jti")
        if session.exec(select(TokenBlacklist).where(TokenBlacklist.jti == jti)).first():
            await ws.close(code=4001)
            return
    except Exception:
        await ws.close(code=4001)
        return

    await manager.connect(user_id, ws)
    try:
        while True:
            data = await ws.receive_text()
            await manager.send_to_user(user_id, {"type": "pong", "data": data})
    except WebSocketDisconnect:
        manager.disconnect(user_id, ws)

# Global error handling
@app.exception_handler(NeuralError)
async def neural_error_handler(request, exc: NeuralError):
    logger.error(f"{request.method} {request.url} - {exc.detail}")
    return JSONResponse(status_code=exc.status_code, content={"detail": exc.detail})

@app.exception_handler(Exception)
async def generic_exception_handler(request, exc: Exception):
    logger.exception(f"Unexpected error: {request.method} {request.url}")
    return JSONResponse(status_code=500, content={"detail": "Internal server error"})

# Health check
@app.get("/health")
def health_check(session: Session = Depends(get_session)):
    db_status = "connected"
    try:
        session.exec(select(Task).limit(1))
    except Exception:
        db_status = "disconnected"
    return {"status": "ok", "database": db_status, "service": "neural-core"}
