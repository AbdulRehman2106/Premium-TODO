import hashlib
import json
from typing import Optional, List
from uuid import UUID, uuid4
from sqlmodel import SQLModel, Field, Relationship, Column, Index
from sqlalchemy import ARRAY, String as SAString
from enum import Enum
from datetime import datetime, timezone
from pydantic import field_validator, field_serializer

class StatusEnum(str, Enum):
    todo = "todo"
    in_progress = "in-progress"
    done = "done"

class ProjectStatusEnum(str, Enum):
    active = "active"
    on_hold = "on_hold"
    completed = "completed"
    archived = "archived"

class PriorityEnum(str, Enum):
    low = "low"
    medium = "medium"
    high = "high"
    urgent = "urgent"

class UserBase(SQLModel):
    email: str = Field(unique=True, index=True)
    username: Optional[str] = Field(default=None, unique=True, index=True)
    full_name: Optional[str] = None

class User(UserBase, table=True):
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    hashed_password: str
    tasks: List["Task"] = Relationship(back_populates="user", cascade_delete=True)
    projects: List["Project"] = Relationship(back_populates="user", cascade_delete=True)
    teams: List["Team"] = Relationship(back_populates="owner", cascade_delete=True)
    memberships: List["TeamMember"] = Relationship(back_populates="user", cascade_delete=True)
    sessions: List["ChatSession"] = Relationship(back_populates="user", cascade_delete=True)

class TaskBase(SQLModel):
    title: str
    description: Optional[str] = None
    status: StatusEnum = Field(default=StatusEnum.todo)
    priority: PriorityEnum = Field(default=PriorityEnum.medium)
    date: str
    time: str
    recurrence: str = Field(default="none")
    reminder_time: int = Field(default=5)
    tags: Optional[str] = Field(default=None)  # stored as JSON-stringified array
    project_id: Optional[UUID] = Field(default=None, foreign_key="project.id", index=True)

    @field_validator("tags", mode="before")
    @classmethod
    def _tags_to_json_str(cls, v):
        """Accept both string[] (API) and JSON string (DB reload) — store as string."""
        if v is None or isinstance(v, str):
            return v
        try:
            return json.dumps(list(v))
        except (TypeError, ValueError):
            return v

    @field_serializer("tags")
    def _tags_from_json_str(self, v):
        """Emit tags as a list in API responses (frontend expects string[])."""
        if not v:
            return None
        if isinstance(v, list):
            return v
        try:
            parsed = json.loads(v)
            return parsed if isinstance(parsed, list) else [v]
        except (TypeError, ValueError):
            return [v] if v else None

class Task(TaskBase, table=True):
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    user_id: UUID = Field(foreign_key="user.id", index=True, ondelete="CASCADE")
    user: User = Relationship(back_populates="tasks")
    project: Optional["Project"] = Relationship(back_populates="tasks")
    __table_args__ = (Index("idx_task_user_status", "user_id", "status"),)

class ChatSession(SQLModel, table=True):
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    user_id: UUID = Field(foreign_key="user.id")
    title: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc).replace(tzinfo=None))
    messages: List["ChatMessage"] = Relationship(back_populates="session")
    user: User = Relationship(back_populates="sessions")

class ProjectBase(SQLModel):
    name: str
    description: Optional[str] = None
    status: ProjectStatusEnum = Field(default=ProjectStatusEnum.active)
    color: str = Field(default="#6366f1")

class Project(ProjectBase, table=True):
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    user_id: UUID = Field(foreign_key="user.id", index=True, ondelete="CASCADE")
    user: User = Relationship(back_populates="projects")
    tasks: List["Task"] = Relationship(back_populates="project")

class ChatMessage(SQLModel, table=True):
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    session_id: UUID = Field(foreign_key="chatsession.id")
    role: str # "user" or "assistant"
    content: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc).replace(tzinfo=None))
    session: ChatSession = Relationship(back_populates="messages")

class TeamBase(SQLModel):
    name: str
    description: Optional[str] = None

class Team(TeamBase, table=True):
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    owner_id: UUID = Field(foreign_key="user.id")
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc).replace(tzinfo=None))
    owner: User = Relationship(back_populates="teams")
    members: List["TeamMember"] = Relationship(back_populates="team")

class TeamMember(SQLModel, table=True):
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    team_id: UUID = Field(foreign_key="team.id")
    user_id: UUID = Field(foreign_key="user.id")
    role: str = Field(default="member")
    joined_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc).replace(tzinfo=None))
    team: Team = Relationship(back_populates="members")
    user: User = Relationship(back_populates="memberships")

class OTP(SQLModel, table=True):
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    email: str = Field(index=True)
    code: str
    purpose: str = Field(default="verify")  # "verify" | "reset"
    expires_at: datetime
    used: bool = Field(default=False)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc).replace(tzinfo=None))

class Notification(SQLModel, table=True):
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    user_id: UUID = Field(foreign_key="user.id", index=True, ondelete="CASCADE")
    title: str
    message: str
    type: str = Field(default="info")
    read: bool = Field(default=False)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc).replace(tzinfo=None), index=True)
    user: User = Relationship()
    __table_args__ = (Index("idx_notif_user_read", "user_id", "read"),)

class ApiKey(SQLModel, table=True):
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    key_hash: str = Field(unique=True, index=True)
    key_prefix: str = Field(default="")  # first 8 chars shown to user (e.g., "ntk_abc...")
    user_id: UUID = Field(foreign_key="user.id")
    name: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc).replace(tzinfo=None))

class TokenBlacklist(SQLModel, table=True):
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    jti: str = Field(index=True)
    expires_at: datetime
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc).replace(tzinfo=None))

class TaskComment(SQLModel, table=True):
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    task_id: UUID = Field(foreign_key="task.id", index=True, ondelete="CASCADE")
    user_id: UUID = Field(foreign_key="user.id", index=True)
    content: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc).replace(tzinfo=None))

class RateLimitEntry(SQLModel, table=True):
    """Tracks API key rate limits — one row per request within the window."""
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    key_hash: str = Field(index=True)
    window_start: datetime = Field(index=True)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc).replace(tzinfo=None))

class ProjectCreate(ProjectBase):
    pass

class ProjectUpdate(SQLModel):
    name: Optional[str] = None
    description: Optional[str] = None
    status: Optional[ProjectStatusEnum] = None
    color: Optional[str] = None

class TeamPublic(TeamBase):
    id: UUID
    owner_id: UUID
    created_at: datetime

class TeamCreate(TeamBase):
    pass

class TeamUpdate(SQLModel):
    name: Optional[str] = None
    description: Optional[str] = None

class UserCreate(UserBase):
    password: str

class UserUpdate(SQLModel):
    email: Optional[str] = None
    full_name: Optional[str] = None

class RegisterRequest(SQLModel):
    email: str
    password: str
    name: Optional[str] = None
    full_name: Optional[str] = None

class UserPublic(UserBase):
    id: UUID

class TaskCreate(TaskBase):
    pass

class TaskUpdate(SQLModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[StatusEnum] = None
    priority: Optional[PriorityEnum] = None
    date: Optional[str] = None
    time: Optional[str] = None
    recurrence: Optional[str] = None
    reminder_time: Optional[int] = None
    tags: Optional[str] = None
    project_id: Optional[UUID] = None

class AIChatRequest(SQLModel):
    message: str
    session_id: Optional[UUID] = None

class AIChatResponse(SQLModel):
    response: str
    session_id: UUID

class ChatSessionPublic(SQLModel):
    id: UUID
    title: str
    created_at: datetime

class AIAnalyzeRequest(SQLModel):
    tasks: List[TaskBase]
