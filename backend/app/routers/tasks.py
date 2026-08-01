"""Task CRUD endpoints."""
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Query
from sqlmodel import Session, select
from typing import List, Optional
from uuid import UUID

from ..database import get_session
from ..models import User, Task, TaskCreate, TaskUpdate, StatusEnum, PriorityEnum
from ..auth import get_current_user as auth_get_current_user
from ..pagination import pagination_params, Pagination

router = APIRouter(tags=["tasks"])


def _push_event(user_id: str, event_type: str, payload: dict):
    """Fire-and-forget WebSocket push — never blocks the request."""
    try:
        from ..main import manager
        import asyncio
        # Safe in both sync (no running loop) and async contexts.
        try:
            asyncio.get_running_loop()
        except RuntimeError:
            # Sync endpoint — run on its own loop, do not await.
            asyncio.run(manager.send_to_user(user_id, {
                "type": event_type,
                "payload": payload,
            }))
        else:
            # Already inside an event loop — spawn task on it.
            asyncio.ensure_future(manager.send_to_user(user_id, {
                "type": event_type,
                "payload": payload,
            }))
    except Exception:
        pass  # WebSocket push is best-effort


@router.get("/tasks/", response_model=List[Task])
def read_tasks(
    current_user: User = Depends(auth_get_current_user),
    session: Session = Depends(get_session),
    pagination: Pagination = Depends(pagination_params),
    status: Optional[StatusEnum] = Query(None, description="Filter by status"),
    priority: Optional[PriorityEnum] = Query(None, description="Filter by priority"),
    search: Optional[str] = Query(None, min_length=1, max_length=200, description="Text search in title/description"),
    date_from: Optional[str] = Query(None, description="Start date (YYYY-MM-DD)"),
    date_to: Optional[str] = Query(None, description="End date (YYYY-MM-DD)"),
    project_id: Optional[UUID] = Query(None, description="Filter by project"),
):
    query = select(Task).where(Task.user_id == current_user.id)

    if status:
        query = query.where(Task.status == status)
    if priority:
        query = query.where(Task.priority == priority)
    if search:
        pattern = f"%{search}%"
        query = query.where(
            (Task.title.ilike(pattern)) | (Task.description.ilike(pattern))
        )
    if date_from:
        query = query.where(Task.date >= date_from)
    if date_to:
        query = query.where(Task.date <= date_to)
    if project_id:
        query = query.where(Task.project_id == project_id)

    return session.exec(
        query.order_by(Task.date, Task.time).offset(pagination.skip).limit(pagination.limit)
    ).all()


@router.post("/tasks/", response_model=Task)
def create_task(task: TaskCreate, current_user: User = Depends(auth_get_current_user), session: Session = Depends(get_session)):
    try:
        db_task = Task.model_validate(task, update={"user_id": current_user.id})
        session.add(db_task)
        session.commit()
        session.refresh(db_task)
        _push_event(str(current_user.id), "task:created", {"id": str(db_task.id)})
        return db_task
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.patch("/tasks/{task_id}", response_model=Task)
def update_task(task_id: UUID, task_update: TaskUpdate, current_user: User = Depends(auth_get_current_user), session: Session = Depends(get_session)):
    db_task = session.get(Task, task_id)
    if not db_task or db_task.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Task not found")
    task_data = task_update.model_dump(exclude_unset=True)
    for key, value in task_data.items():
        setattr(db_task, key, value)
    session.add(db_task)
    session.commit()
    session.refresh(db_task)
    _push_event(str(current_user.id), "task:updated", {"id": str(db_task.id), **task_data})
    return db_task


@router.delete("/tasks/{task_id}")
def delete_task(task_id: UUID, current_user: User = Depends(auth_get_current_user), session: Session = Depends(get_session)):
    db_task = session.get(Task, task_id)
    if not db_task or db_task.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Task not found")
    session.delete(db_task)
    session.commit()
    _push_event(str(current_user.id), "task:deleted", {"id": str(task_id)})
    return {"status": "success"}
