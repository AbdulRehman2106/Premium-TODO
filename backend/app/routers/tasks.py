"""Task CRUD endpoints."""
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from typing import List
from uuid import UUID

from ..database import get_session
from ..models import User, Task, TaskCreate, TaskUpdate
from ..auth import get_current_user as auth_get_current_user

router = APIRouter(tags=["tasks"])


@router.get("/tasks/", response_model=List[Task])
def read_tasks(current_user: User = Depends(auth_get_current_user), session: Session = Depends(get_session)):
    return session.exec(select(Task).where(Task.user_id == current_user.id)).all()


@router.post("/tasks/", response_model=Task)
def create_task(task: TaskCreate, current_user: User = Depends(auth_get_current_user), session: Session = Depends(get_session)):
    try:
        db_task = Task.model_validate(task, update={"user_id": current_user.id})
        session.add(db_task)
        session.commit()
        session.refresh(db_task)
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
    return db_task


@router.delete("/tasks/{task_id}")
def delete_task(task_id: UUID, current_user: User = Depends(auth_get_current_user), session: Session = Depends(get_session)):
    db_task = session.get(Task, task_id)
    if not db_task or db_task.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Task not found")
    session.delete(db_task)
    session.commit()
    return {"status": "success"}
