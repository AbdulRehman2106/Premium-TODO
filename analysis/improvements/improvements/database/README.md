# Database Improvements

## 1. SQLite Fallback No WAL Mode -- Concurrent Write Failures

### Current Situation
```python
engine = create_engine(SQLITE_URL, connect_args={"check_same_thread": False})
```

### Problem
- SQLite default journal mode is DELETE -- readers block writers
- `check_same_thread=False` is required for FastAPI async but opens up concurrency issues
- With FastAPI's threaded async model, concurrent requests hit "database is locked" errors
- In production with Postgres this is fine, but during development or Postgres outage, the app breaks

### Impact
Reliability (development)

### Recommended Improvement
Enable WAL mode and add retry logic:
```python
engine = create_engine(
    SQLITE_URL,
    connect_args={"check_same_thread": False},
    pool_pre_ping=True,
)

# Enable WAL mode after connection
@event.listens_for(engine, "connect")
def set_sqlite_pragma(dbapi_connection, connection_record):
    cursor = dbapi_connection.cursor()
    cursor.execute("PRAGMA journal_mode=WAL")
    cursor.execute("PRAGMA synchronous=NORMAL")
    cursor.close()
```

### Implementation Steps
1. Add SQLAlchemy event listener for WAL mode
2. Add synchronous=NORMAL for better write performance
3. Add retry wrapper for "database is locked" errors (up to 3 retries with backoff)
4. Log warnings when falling back to SQLite

### Estimated Effort
Low (30 min)

### Priority
Medium

### Expected Benefits
- Concurrent writes work on SQLite
- Better write throughput
- Visible fallback logging

### Confidence
High

---

## 2. Task.tags Stored as JSON String -- Not Queryable

### Current Situation
```python
class Task(TaskBase, table=True):
    tags: Optional[str] = Field(default=None)  # JSON-stringified array
```
The frontend sends and receives `tags` as `string[]`, but the database stores it as a JSON-stringified string. The frontend/taskStore TypeScript definition says `tags: string[]`.

### Problem
- Cannot query tasks by tag at the database level (no `WHERE 'urgent' = ANY(tags)`)
- All tag filtering must be done in application memory after loading all tasks
- Serialization/deserialization overhead for every task
- Type mismatch between frontend (`string[]`) and database (`str`)
- Tags are not enforced as valid JSON -- corrupt data on migration or manual DB edit

### Impact
Performance, Maintainability

### Recommended Improvement
Use PostgreSQL native array type (SQLModel/ARRAY) instead of JSON string:
```python
from sqlalchemy import ARRAY, String

class Task(TaskBase, table=True):
    tags: Optional[List[str]] = Field(default=None, sa_column=Column(ARRAY(String)))
```
Or, if SQLite compatibility is required, keep the JSON string but add a `@property` for typed access and database-level indexing via GIN/expression index on Postgres.

### Implementation Steps
1. Change tags field to use `ARRAY(String)` via SaColumn
2. Update API to always send/receive as proper JSON array
3. Add GIN index on tags for Postgres
4. Add migration script

### Estimated Effort
Medium (1-2 hours)

### Priority
Medium

### Expected Benefits
- Database-level tag queries
- Proper type enforcement
- Better performance for tag-filtered queries

### Risks
- May break existing data with string-encoded tags -- need migration to convert strings to arrays

### Confidence
Medium

---

## 3. No Unique Constraint on TeamMember(team_id, user_id)

### Current Situation
```python
class TeamMember(SQLModel, table=True):
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    team_id: UUID = Field(foreign_key="team.id")
    user_id: UUID = Field(foreign_key="user.id")
    role: str = Field(default="member")
```
No unique constraint on (team_id, user_id) combination.

### Problem
- Race condition allows adding the same user to a team multiple times
- The frontend checks for duplicates before API calls, but the backend `add_member` endpoint has a race window
- Duplicate membership records cause incorrect counts and confusing API responses
- The frontend explicitly checks `exec(select(TeamMember).where(...)).first()` but another request could slip in

### Impact
Data Integrity

### Recommended Improvement
Add a unique constraint at the database level:
```python
class TeamMember(SQLModel, table=True):
    __table_args__ = (
        UniqueConstraint("team_id", "user_id", name="uq_team_member"),
    )
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    team_id: UUID = Field(foreign_key="team.id")
    user_id: UUID = Field(foreign_key="user.id")
    role: str = Field(default="member")
```

### Implementation Steps
1. Add `__table_args__` with UniqueConstraint to TeamMember
2. Generate Alembic migration
3. Clean up any existing duplicates before applying constraint (may fail on dirty data)
4. Update `add_member` error handling to catch integrity errors

### Estimated Effort
Low (15 min)

### Priority
High

### Expected Benefits
- No duplicate team members
- Integrity enforced at DB level
- Race condition protection

### Confidence
High

---

## 4. ChatMessage.session_id Foreign Key Has No Cascade -- Orphaned Messages

### Current Situation
```python
class ChatMessage(SQLModel, table=True):
    session_id: UUID = Field(foreign_key="chatsession.id")
```
The `delete_session` endpoint manually deletes messages:
```python
messages = session.exec(select(ChatMessage).where(ChatMessage.session_id == session_id)).all()
for msg in messages:
    session.delete(msg)
```

### Problem
- Manual cascade in application code is fragile -- if the endpoint errors after deleting messages, session deletion is skipped
- If a session is deleted directly via DB, messages are orphaned
- No DB-level CASCADE means raw SQL deletes break referential integrity
- Manual cascade is slower (N queries instead of 1)

### Impact
Data Integrity, Performance

### Recommended Improvement
Add `ondelete="CASCADE"` and remove manual child deletion:
```python
class ChatMessage(SQLModel, table=True):
    session_id: UUID = Field(foreign_key="chatsession.id", ondelete="CASCADE")
```

### Implementation Steps
1. Add `ondelete="CASCADE"` to ChatMessage.session_id
2. Remove manual message deletion from `delete_session` endpoint
3. Generate migration
4. Apply to other FK fields as needed

### Estimated Effort
Low (15 min)

### Priority
Medium

### Expected Benefits
- DB-level referential integrity
- Simpler delete endpoint
- Faster session deletion

### Confidence
High

---

## 5. ChatSession and OTP Have No Index on user_id/email Queries

### Current Situation
```python
class ChatSession(SQLModel, table=True):
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    user_id: UUID = Field(foreign_key="user.id")  # No index

class OTP(SQLModel, table=True):
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    email: str = Field(index=True)  # Has index
    code: str  # queried with email, but no composite index
```

### Problem
- `GET /ai/sessions/` filters by `user_id` -- no index, linear scan
- `GET /ai/sessions/{id}` message loading may be slow for sessions with many messages
- OTP queries always filter by email + code + purpose -- composite index would be faster
- No index on `OTP.expires_at` -- cleanup of expired OTPs requires full scan

### Impact
Performance

### Recommended Improvement
Add indexes:
```python
class ChatSession(SQLModel, table=True):
    user_id: UUID = Field(foreign_key="user.id", index=True)

class OTP(SQLModel, table=True):
    __table_args__ = (
        Index("idx_otp_email_purpose", "email", "purpose"),
    )
    expires_at: datetime = Field(index=True)
```

### Implementation Steps
1. Add index on ChatSession.user_id
2. Add composite index on OTP(email, purpose)
3. Add index on OTP.expires_at for cleanup queries
4. Generate migration

### Estimated Effort
Low (15 min)

### Priority
Medium

### Expected Benefits
- Faster session listing for users with many sessions
- Faster OTP verification queries
- Efficient OTP cleanup

### Confidence
High
