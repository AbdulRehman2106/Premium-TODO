"""Task comment endpoints."""
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from typing import List
from uuid import UUID

from ..database import get_session
from ..models import User, Task, TaskComment
from ..auth import get_current_user as auth_get_current_user

router = APIRouter(tags=["tasks"])


def _get_owned_task(task_id: UUID, current_user: User, session: Session) -> Task:
    """Fetch a task owned by the current user, or raise 404/403."""
    task = session.get(Task, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    if task.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not your task")
    return task


@router.get("/tasks/{task_id}/comments", response_model=List[dict])
def list_comments(
    task_id: UUID,
    current_user: User = Depends(auth_get_current_user),
    session: Session = Depends(get_session),
):
    _get_owned_task(task_id, current_user, session)
    comments = session.exec(
        select(TaskComment)
        .where(TaskComment.task_id == task_id)
        .order_by(TaskComment.created_at.asc())
    ).all()
    return [
        {
            "id": str(c.id),
            "content": c.content,
            "user_id": str(c.user_id),
            "created_at": c.created_at.isoformat(),
        }
        for c in comments
    ]


@router.post("/tasks/{task_id}/comments")
def create_comment(
    task_id: UUID,
    content: str,
    current_user: User = Depends(auth_get_current_user),
    session: Session = Depends(get_session),
):
    if not content or not content.strip():
        raise HTTPException(status_code=400, detail="Comment cannot be empty")
    _get_owned_task(task_id, current_user, session)
    comment = TaskComment(
        task_id=task_id,
        user_id=current_user.id,
        content=content.strip(),
    )
    session.add(comment)
    session.commit()
    session.refresh(comment)
    return {
        "id": str(comment.id),
        "content": comment.content,
        "user_id": str(comment.user_id),
        "created_at": comment.created_at.isoformat(),
    }


@router.delete("/tasks/{task_id}/comments/{comment_id}")
def delete_comment(
    task_id: UUID,
    comment_id: UUID,
    current_user: User = Depends(auth_get_current_user),
    session: Session = Depends(get_session),
):
    _get_owned_task(task_id, current_user, session)
    comment = session.get(TaskComment, comment_id)
    if not comment or comment.task_id != task_id:
        raise HTTPException(status_code=404, detail="Comment not found")
    if comment.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not your comment")
    session.delete(comment)
    session.commit()
    return {"status": "success"}
