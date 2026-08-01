"""Notification endpoints."""
from fastapi import APIRouter, Depends
from sqlmodel import Session, select
from typing import List
from uuid import UUID

from ..database import get_session
from ..models import User, Notification
from ..auth import get_current_user as auth_get_current_user
from ..pagination import pagination_params, Pagination

router = APIRouter(tags=["notifications"])


@router.get("/notifications/", response_model=List[Notification])
def list_notifications(
    current_user: User = Depends(auth_get_current_user),
    session: Session = Depends(get_session),
    pagination: Pagination = Depends(pagination_params),
):
    return session.exec(
        select(Notification)
        .where(Notification.user_id == current_user.id)
        .order_by(Notification.created_at.desc())
        .offset(pagination.skip)
        .limit(pagination.limit)
    ).all()


@router.patch("/notifications/{notification_id}/read")
def mark_read(notification_id: UUID, current_user: User = Depends(auth_get_current_user), session: Session = Depends(get_session)):
    n = session.get(Notification, notification_id)
    if n and n.user_id == current_user.id:
        n.read = True
        session.add(n)
        session.commit()
    return {"status": "success"}


@router.post("/notifications/read-all")
def mark_all_read(current_user: User = Depends(auth_get_current_user), session: Session = Depends(get_session)):
    notifs = session.exec(select(Notification).where(Notification.user_id == current_user.id, Notification.read == False)).all()
    for n in notifs:
        n.read = True
        session.add(n)
    session.commit()
    return {"status": "success"}


@router.delete("/notifications/{notification_id}")
def delete_notification(notification_id: UUID, current_user: User = Depends(auth_get_current_user), session: Session = Depends(get_session)):
    n = session.get(Notification, notification_id)
    if n and n.user_id == current_user.id:
        session.delete(n)
        session.commit()
    return {"status": "success"}
