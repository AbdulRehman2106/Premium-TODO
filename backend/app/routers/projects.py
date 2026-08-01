"""Project CRUD endpoints."""
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from typing import List
from uuid import UUID

from ..database import get_session
from ..models import User, Project, ProjectCreate, ProjectUpdate
from ..auth import get_current_user as auth_get_current_user
from ..pagination import pagination_params, Pagination

router = APIRouter(tags=["projects"])


@router.get("/projects/", response_model=List[Project])
def read_projects(
    current_user: User = Depends(auth_get_current_user),
    session: Session = Depends(get_session),
    pagination: Pagination = Depends(pagination_params),
):
    return session.exec(
        select(Project)
        .where(Project.user_id == current_user.id)
        .offset(pagination.skip)
        .limit(pagination.limit)
    ).all()


@router.post("/projects/", response_model=Project)
def create_project(project: ProjectCreate, current_user: User = Depends(auth_get_current_user), session: Session = Depends(get_session)):
    try:
        db_project = Project.model_validate(project, update={"user_id": current_user.id})
        session.add(db_project)
        session.commit()
        session.refresh(db_project)
        return db_project
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.patch("/projects/{project_id}", response_model=Project)
def update_project(project_id: UUID, project_update: ProjectUpdate, current_user: User = Depends(auth_get_current_user), session: Session = Depends(get_session)):
    db_project = session.get(Project, project_id)
    if not db_project or db_project.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Project not found")
    data = project_update.model_dump(exclude_unset=True)
    for key, value in data.items():
        setattr(db_project, key, value)
    session.add(db_project)
    session.commit()
    session.refresh(db_project)
    return db_project


@router.delete("/projects/{project_id}")
def delete_project(project_id: UUID, current_user: User = Depends(auth_get_current_user), session: Session = Depends(get_session)):
    db_project = session.get(Project, project_id)
    if not db_project or db_project.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Project not found")
    session.delete(db_project)
    session.commit()
    return {"status": "success"}
