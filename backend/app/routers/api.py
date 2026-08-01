"""Upload, API Key management, and public API endpoints."""
import hashlib, os, secrets, time, uuid as uuid_mod
from fastapi import APIRouter, Depends, HTTPException, Header, UploadFile, File
from sqlmodel import Session, select
from typing import List
from uuid import UUID
from datetime import datetime, timedelta, timezone

from ..database import get_session
from ..models import User, ApiKey, Task, TaskCreate, RateLimitEntry
from ..auth import get_current_user as auth_get_current_user
from ..pagination import pagination_params, Pagination

router = APIRouter(tags=["api"])

UPLOAD_DIR = "uploads"

_API_RATE_LIMIT = 100
_API_RATE_WINDOW = 60


def _check_rate_limit(key_hash: str, session: Session):
    """Check API key rate limit using DB entries. Cleans stale rows."""
    now = datetime.now(timezone.utc).replace(tzinfo=None)
    window_start = now - timedelta(seconds=_API_RATE_WINDOW)

    # Clean stale entries for this key
    stale = session.exec(
        select(RateLimitEntry).where(
            RateLimitEntry.key_hash == key_hash,
            RateLimitEntry.window_start < window_start,
        )
    ).all()
    for s in stale:
        session.delete(s)

    # Count requests in current window
    count = session.exec(
        select(RateLimitEntry).where(
            RateLimitEntry.key_hash == key_hash,
            RateLimitEntry.window_start >= window_start,
        )
    ).all()
    if len(count) >= _API_RATE_LIMIT:
        raise HTTPException(
            status_code=429,
            detail=f"Rate limit exceeded. Max {_API_RATE_LIMIT} requests per {_API_RATE_WINDOW}s.",
        )

    session.add(RateLimitEntry(key_hash=key_hash, window_start=now))
    session.commit()


async def get_api_key_user(
    x_api_key: str = Header(..., alias="X-API-Key"),
    session: Session = Depends(get_session),
):
    if not x_api_key:
        raise HTTPException(status_code=401, detail="X-API-Key header required")
    key_hash = hashlib.sha256(x_api_key.encode()).hexdigest()
    key_row = session.exec(select(ApiKey).where(ApiKey.key_hash == key_hash)).first()
    if not key_row:
        raise HTTPException(status_code=401, detail="Invalid API key")
    user = session.get(User, key_row.user_id)
    if not user:
        raise HTTPException(status_code=401, detail="API key owner not found")
    _check_rate_limit(key_hash, session)
    return user


@router.post("/upload")
async def upload_file(
    file: UploadFile = File(...),
    current_user: User = Depends(auth_get_current_user)
):
    MAX_SIZE = 10 * 1024 * 1024
    ALLOWED_TYPES = {"image/jpeg", "image/png", "image/gif", "image/webp", "application/pdf", "text/plain"}
    if file.content_type and file.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=400, detail=f"File type {file.content_type} not allowed")
    content = await file.read()
    if len(content) > MAX_SIZE:
        raise HTTPException(status_code=400, detail="File exceeds 10MB limit")
    ext = os.path.splitext(file.filename)[1].lower() if file.filename else ".bin"
    safe_ext = ext if ext in {".jpg", ".jpeg", ".png", ".gif", ".webp", ".pdf", ".txt"} else ".bin"
    filename = f"{uuid_mod.uuid4()}{safe_ext}"
    filepath = os.path.join(UPLOAD_DIR, filename)
    with open(filepath, "wb") as f:
        f.write(content)
    return {"url": f"/uploads/{filename}", "size": len(content)}


# ─── API Key management ─────────────────────────────────────────

@router.post("/api/v1/api-keys")
def create_api_key(name: str, current_user: User = Depends(auth_get_current_user), session: Session = Depends(get_session)):
    raw_key = f"ntk_{secrets.token_urlsafe(32)}"
    key_hash = hashlib.sha256(raw_key.encode()).hexdigest()
    key_prefix = raw_key[:12]
    db_key = ApiKey(key_hash=key_hash, key_prefix=key_prefix, user_id=current_user.id, name=name)
    session.add(db_key)
    session.commit()
    session.refresh(db_key)
    return {"id": str(db_key.id), "key": raw_key, "name": db_key.name, "created_at": db_key.created_at.isoformat()}


@router.get("/api/v1/api-keys")
def list_api_keys(current_user: User = Depends(auth_get_current_user), session: Session = Depends(get_session)):
    keys = session.exec(select(ApiKey).where(ApiKey.user_id == current_user.id)).all()
    return [{"id": str(k.id), "name": k.name, "key_preview": k.key_prefix + "...", "created_at": k.created_at.isoformat()} for k in keys]


@router.delete("/api/v1/api-keys/{key_id}")
def delete_api_key(key_id: UUID, current_user: User = Depends(auth_get_current_user), session: Session = Depends(get_session)):
    key_row = session.get(ApiKey, key_id)
    if not key_row or key_row.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="API key not found")
    session.delete(key_row)
    session.commit()
    return {"status": "success"}


# ─── Public API (API-key protected) ─────────────────────────────

@router.get("/api/v1/tasks")
def public_list_tasks(
    current_user: User = Depends(get_api_key_user),
    session: Session = Depends(get_session),
    pagination: Pagination = Depends(pagination_params),
):
    return session.exec(
        select(Task)
        .where(Task.user_id == current_user.id)
        .offset(pagination.skip)
        .limit(pagination.limit)
    ).all()


@router.post("/api/v1/tasks")
def public_create_task(task: TaskCreate, current_user: User = Depends(get_api_key_user), session: Session = Depends(get_session)):
    db_task = Task.model_validate(task, update={"user_id": current_user.id})
    session.add(db_task)
    session.commit()
    session.refresh(db_task)
    return db_task
