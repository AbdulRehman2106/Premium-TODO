"""Team CRUD and membership endpoints."""
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from typing import List
from uuid import UUID

from ..database import get_session
from ..models import User, Team, TeamCreate, TeamUpdate, TeamMember, TeamPublic
from ..auth import get_current_user as auth_get_current_user

router = APIRouter(tags=["teams"])


@router.get("/teams/", response_model=List[TeamPublic])
def list_teams(current_user: User = Depends(auth_get_current_user), session: Session = Depends(get_session)):
    owned = session.exec(select(Team).where(Team.owner_id == current_user.id)).all()
    member_team_ids = session.exec(select(TeamMember.team_id).where(TeamMember.user_id == current_user.id)).all()
    member_teams = session.exec(select(Team).where(Team.id.in_(member_team_ids))).all() if member_team_ids else []
    return owned + member_teams


@router.post("/teams/", response_model=TeamPublic)
def create_team(team: TeamCreate, current_user: User = Depends(auth_get_current_user), session: Session = Depends(get_session)):
    db_team = Team(name=team.name, description=team.description, owner_id=current_user.id)
    session.add(db_team)
    session.commit()
    session.refresh(db_team)
    member = TeamMember(team_id=db_team.id, user_id=current_user.id, role="owner")
    session.add(member)
    session.commit()
    return db_team


@router.get("/teams/{team_id}", response_model=TeamPublic)
def get_team(team_id: UUID, current_user: User = Depends(auth_get_current_user), session: Session = Depends(get_session)):
    team = session.get(Team, team_id)
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")
    return team


@router.get("/teams/{team_id}/members", response_model=List[TeamMember])
def list_members(team_id: UUID, current_user: User = Depends(auth_get_current_user), session: Session = Depends(get_session)):
    team = session.get(Team, team_id)
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")
    return session.exec(select(TeamMember).where(TeamMember.team_id == team_id)).all()


@router.post("/teams/{team_id}/members")
def add_member(team_id: UUID, email: str, current_user: User = Depends(auth_get_current_user), session: Session = Depends(get_session)):
    team = session.get(Team, team_id)
    if not team or team.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Only team owner can add members")
    user = session.exec(select(User).where(User.email == email)).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    existing = session.exec(select(TeamMember).where(TeamMember.team_id == team_id, TeamMember.user_id == user.id)).first()
    if existing:
        raise HTTPException(status_code=400, detail="Already a member")
    member = TeamMember(team_id=team_id, user_id=user.id, role="member")
    session.add(member)
    session.commit()
    return {"status": "success", "user_email": user.email, "user_name": user.full_name}


@router.delete("/teams/{team_id}/members/{member_id}")
def remove_member(team_id: UUID, member_id: UUID, current_user: User = Depends(auth_get_current_user), session: Session = Depends(get_session)):
    team = session.get(Team, team_id)
    if not team or team.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Only team owner can remove members")
    member = session.get(TeamMember, member_id)
    if not member:
        raise HTTPException(status_code=404, detail="Member not found")
    session.delete(member)
    session.commit()
    return {"status": "success"}


@router.delete("/teams/{team_id}")
def delete_team(team_id: UUID, current_user: User = Depends(auth_get_current_user), session: Session = Depends(get_session)):
    team = session.get(Team, team_id)
    if not team or team.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Only team owner can delete")
    members = session.exec(select(TeamMember).where(TeamMember.team_id == team_id)).all()
    for m in members:
        session.delete(m)
    session.delete(team)
    session.commit()
    return {"status": "success"}
