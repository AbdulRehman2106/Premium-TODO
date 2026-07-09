# Backend Improvements

## 1. Silent Bare Except Catches in Endpoints -- Complete Error Hiding

### Current Situation
Multiple FastAPI endpoints use bare `except:` blocks that swallow all errors and return empty results:
```python
@app.get("/tasks/")
def read_tasks(...):
    try:
        tasks = session.exec(select(Task).where(Task.user_id == current_user.id)).all()
        return tasks
    except:
        return []  # <-- hides all errors
```
This pattern appears in:
- `GET /tasks/` -- returns `[]` on error
- `GET /projects/` -- returns `[]` on error
- `GET /notifications/` -- returns `[]` on error
- `GET /ai/sessions/` -- returns `[]` on error
- `GET /ai/sessions/{id}` -- returns `[]` on error

### Problem
- Any exception (DB down, permission error, serialization failure) returns an empty array
- Silent data loss -- user sees "no tasks" when the DB is unavailable
- Operations team has no visibility into failures
- Impossible to distinguish "no data" from "can't fetch data"
- Users get a broken experience with no indication of the problem

### Impact
Reliability, UX, Debugging

### Recommended Improvement
Remove bare excepts and let the global error handler manage exceptions:
```python
@app.get("/tasks/")
def read_tasks(
    current_user: User = Depends(auth_get_current_user),
    session: Session = Depends(get_session)
):
    tasks = session.exec(select(Task).where(Task.user_id == current_user.id)).all()
    return tasks
```
If error handling is needed, use specific exceptions:
```python
except SQLAlchemyError as e:
    logger.error(f"Database error fetching tasks: {e}")
    raise HTTPException(status_code=503, detail="Database unavailable")
```

### Implementation Steps
1. Remove `try/except` blocks from GET /tasks/, /projects/, /notifications/, /ai/sessions/
2. Let exceptions propagate to the global handler for consistent 500 responses
3. For DB-specific errors, catch `SQLAlchemyError` and return 503
4. Add frontend error states to handle 500/503 responses

### Estimated Effort
Low (30 min)

### Priority
Critical

### Expected Benefits
- Users see error states instead of empty data
- Operations can detect failures
- Frontend can show retry buttons on errors

### Risks
- Requires frontend to handle error states (loading skeletons + error UI)

### Confidence
High

---

## 2. Upload File Endpoint -- No Auth, No Size Limit, No Type Validation

### Current Situation
```python
@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    filename = f"{uuid_mod.uuid4()}-{file.filename}"
    filepath = os.path.join(UPLOAD_DIR, filename)
    with open(filepath, "wb") as f:
        content = await file.read()
        f.write(content)
    return {"url": f"/uploads/{filename}"}
```

### Problem
- **No authentication** -- anyone can upload files without a token
- **No file size limit** -- a multi-GB file can exhaust disk space
- **No file type validation** -- .exe, .html, or malicious files can be uploaded
- **No ownership tracking** -- no user_id associated with uploads
- **Path traversal risk** -- `file.filename` could contain `../` sequences (partially mitigated by uuid prefix, but unsanitized)
- Files are stored with original names in URL (minus UUID prefix)

### Impact
Security, Reliability

### Recommended Improvement
Add auth, size limits, type validation:
```python
@app.post("/upload")
async def upload_file(
    file: UploadFile = File(...),
    current_user: User = Depends(auth_get_current_user)
):
    MAX_SIZE = 10 * 1024 * 1024  # 10MB
    ALLOWED_TYPES = {"image/jpeg", "image/png", "image/gif", "application/pdf", "text/plain"}

    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=400, detail=f"File type {file.content_type} not allowed")

    content = await file.read()
    if len(content) > MAX_SIZE:
        raise HTTPException(status_code=400, detail="File exceeds 10MB limit")

    ext = os.path.splitext(file.filename)[1].lower()
    safe_ext = ext if ext in {".jpg", ".jpeg", ".png", ".gif", ".pdf", ".txt"} else ".bin"
    filename = f"{uuid_mod.uuid4()}{safe_ext}"
    filepath = os.path.join(UPLOAD_DIR, filename)

    with open(filepath, "wb") as f:
        f.write(content)

    return {"url": f"/uploads/{filename}", "size": len(content)}
```

### Implementation Steps
1. Add `current_user` dependency to the upload endpoint
2. Add MAX_SIZE constant and validate before writing
3. Add content-type allowlist validation
4. Sanitize filename extension extraction
5. Store user_id with file metadata (optional: create FileMetadata model)

### Estimated Effort
Low (30 min)

### Priority
High

### Expected Benefits
- Unauthenticated uploads blocked
- Disk exhaustion prevented
- Malicious file types blocked

### Confidence
High

---

## 3. GET /teams/{id} Missing Auth -- Unauthenticated Team Data Access

### Current Situation
```python
@app.get("/teams/{team_id}", response_model=TeamPublic)
def get_team(team_id: UUID, session: Session = Depends(get_session)):
    team = session.get(Team, team_id)
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")
    return team
```
No `current_user` dependency -- anyone can query any team by ID.

### Problem
- Full team data (name, description, owner_id, created_at) exposed without auth
- Team enumeration possible by iterating UUIDs
- No user verification -- even `/teams/` list endpoint requires auth, but individual team access does not

### Impact
Security

### Recommended Improvement
Add `current_user` dependency:
```python
@app.get("/teams/{team_id}", response_model=TeamPublic)
def get_team(
    team_id: UUID,
    current_user: User = Depends(auth_get_current_user),
    session: Session = Depends(get_session)
):
    team = session.get(Team, team_id)
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")
    if team.owner_id != current_user.id and current_user.id not in [m.user_id for m in team.members]:
        raise HTTPException(status_code=403, detail="Access denied")
    return team
```

### Implementation Steps
1. Add `current_user: User = Depends(auth_get_current_user)` parameter
2. Add membership check -- owner or member can view
3. Raise 403 for unauthorized access

### Estimated Effort
Low (15 min)

### Priority
Critical (already identified in existing report)

### Confidence
High

---

## 4. get_session Dependency Shared -- Single Session Across Request Lifecycle

### Current Situation
```python
def get_session():
    with Session(engine) as session:
        yield session
```

### Problem
- All endpoint dependencies use the same `get_session` generator
- If a dependency before the session fails, the session cleanup never runs (FastAPI handles this, but pattern is fragile)
- No request-level transaction management
- No automatic rollback on exception -- endpoints must call `session.commit()` explicitly, and errors inside try/except may leave uncommitted changes

### Impact
Maintainability

### Recommended Improvement
Add explicit rollback on exception:
```python
def get_session():
    with Session(engine) as session:
        try:
            yield session
            session.commit()
        except Exception:
            session.rollback()
            raise
```

### Implementation Steps
1. Wrap the yield in try/except/rollback pattern
2. Remove explicit `session.commit()` from endpoints where possible
3. Leave explicit commit only for endpoints needing partial-commit patterns (like AI chat with history)

### Estimated Effort
Low (30 min)

### Priority
Medium

### Expected Benefits
- Automatic rollback on errors
- Less boilerplate in endpoints
- Consistent transaction behavior

### Risks
- Some endpoints call commit() then continue processing -- refactor those

### Confidence
Medium

---

## 5. In-Memory Rate Limit Store Has No Cleanup -- Memory Leak

### Current Situation
```python
_api_rate_limit_store: dict[str, list[float]] = {}

def _check_rate_limit(key_hash: str):
    ...
    records = [t for t in records if now - t < _API_RATE_WINDOW]
    ...
    _api_rate_limit_store[key_hash] = records
```

### Problem
- Entries accumulate for every unique API key ever used
- After the rate window, old timestamps are filtered but the key entry persists
- Over time, the dict grows monotonically with active and inactive keys
- No periodic cleanup of stale entries
- With 1000 API keys each making 100 requests in 60s, the store holds 100,000 timestamps

### Impact
Performance, Scalability

### Recommended Improvement
Add periodic cleanup or switch to a fixed-size LRU cache:
```python
from collections import OrderedDict

class RateLimitStore:
    def __init__(self, max_entries: int = 10_000):
        self.store: OrderedDict[str, list[float]] = OrderedDict()
        self.max_entries = max_entries

    def check(self, key_hash: str, limit: int, window: float) -> bool:
        now = time.time()
        if key_hash not in self.store:
            if len(self.store) >= self.max_entries:
                self.store.popitem(last=False)  # evict oldest
            self.store[key_hash] = []
        records = [t for t in self.store[key_hash] if now - t < window]
        if len(records) >= limit:
            return False
        records.append(now)
        self.store[key_hash] = records
        self.store.move_to_end(key_hash)
        return True
```

### Implementation Steps
1. Replace bare dict with LRU-bounded OrderedDict
2. Keep current rate-limit params
3. Add max size enforcement

### Estimated Effort
Low (20 min)

### Priority
Medium

### Expected Benefits
- Memory bound guaranteed
- No stale entry accumulation
- Predictable memory usage

### Confidence
High

---

## 6. SECRET_KEY Check Runs at Import Time on Every Server Start

### Current Situation
```python
SECRET_KEY = os.getenv("SECRET_KEY", "")
if not SECRET_KEY or SECRET_KEY == "your-super-secret-neural-key":
    raise RuntimeError(...)
```

### Problem
- The SECRET_KEY default ("your-super-secret-neural-key") is stored as the default string, visible in code
- The check runs at module import time, not at application startup
- Cannot override the key via environment at runtime in some deployment scenarios
- The error message exposure (already noted in existing report) is compounded by weak-default visibility

### Impact
Security

### Recommended Improvement
Move check to lifespan startup, use a sentinel for unset detection:
```python
_UNSET = object()
SECRET_KEY = os.getenv("SECRET_KEY", _UNSET)
```

### Implementation Steps
1. Remove the default string fallback
2. Move the weak-key check into the `lifespan` startup function
3. Use a sentinel to distinguish "unset" from "set to empty"

### Estimated Effort
Low (15 min)

### Priority
Medium

### Confidence
High
