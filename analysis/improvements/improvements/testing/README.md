# Testing Improvements

## 1. Backend Tests Use Shared State Between Tests (Not Isolated)

### Current Situation
```python
# conftest.py
@pytest.fixture(name="session")
def session_fixture():
    engine = create_engine("sqlite://", ...)
    SQLModel.metadata.create_all(engine)
    with Session(engine) as session:
        yield session
    SQLModel.metadata.drop_all(engine)
```
The in-memory SQLite is shared across all tests within the same session via the fixture. Tests within a module can see each other's data.

### Problem
- `test_list_tasks` creates 2 tasks, then asserts `len(tasks) >= 2` -- but previous tests may have left data too
- Tests that create the same email will collide because the DB persists across tests
- Order-dependent tests -- changing test execution order can break results
- No test isolation means one test failure cascades to many tests
- The `>=` in `assert len(tasks) >= 2` is a smell -- it should be `==` but can't be because clean state isn't guaranteed

### Impact
Reliability, Maintainability

### Recommended Improvement
Add explicit cleanup between tests or use transaction rollback:
```python
@pytest.fixture(name="session")
def session_fixture():
    engine = create_engine("sqlite://", ...)
    connection = engine.connect()
    transaction = connection.begin()
    session = Session(bind=connection)
    SQLModel.metadata.create_all(connection)
    yield session
    session.close()
    transaction.rollback()
    connection.close()
```
Or add a cleanup fixture that truncates all tables after each test.

### Implementation Steps
1. Change session fixture to use transaction rollback pattern
2. Update all tests to use `exact` assertions (== instead of >=) after isolation is confirmed
3. Add a cleanup fixture as a fallback

### Estimated Effort
Medium (1-2 hours)

### Priority
High

### Expected Benefits
- Order-independent tests
- No test data pollution
- Reliable CI runs

### Confidence
High

---

## 2. Minimal Test Coverage for AI Endpoints

### Current Situation
No tests exist for:
- `POST /ai/chat` -- the main AI chat endpoint
- `POST /ai/analyze` -- the task analysis endpoint
- `GET /ai/sessions/` -- listing chat sessions
- `GET /ai/sessions/{id}` -- getting session messages
- `DELETE /ai/sessions/{id}` -- deleting sessions

### Problem
- AI chat is the most complex endpoint (model fallback, tool execution, session management) -- completely untested
- No coverage for error paths: GEMINI_API_KEY missing, model fallback, DB errors
- No coverage for session CRUD with user isolation
- Refactoring AI service risks silent breakage

### Impact
Reliability

### Recommended Improvement
Add tests for AI endpoints with mocked AIService:
```python
# conftest.py
@pytest.fixture(autouse=True)
def mock_ai_service(monkeypatch):
    class MockAI:
        async def get_chat_response(self, *args, **kwargs):
            return "Mock AI response"
        async def analyze_tasks(self, *args, **kwargs):
            return "Mock analysis"
    monkeypatch.setattr("app.main.ai_service", MockAI())

def test_ai_chat_create_session(client, auth_headers):
    res = client.post("/ai/chat", json={
        "message": "Hello",
    }, headers=auth_headers)
    assert res.status_code == 200
    data = res.json()
    assert "response" in data
    assert "session_id" in data

def test_ai_chat_invalid_session(client, auth_headers):
    res = client.post("/ai/chat", json={
        "message": "Hello",
        "session_id": str(uuid4()),
    }, headers=auth_headers)
    assert res.status_code == 404

def test_ai_sessions_user_isolation(client, auth_headers, second_auth_headers):
    # User A creates a session
    res = client.post("/ai/chat", json={"message": "Hi"}, headers=auth_headers)
    session_id = res.json()["session_id"]
    # User B should not see it
    res = client.get("/ai/sessions/", headers=second_auth_headers)
    assert session_id not in [s["id"] for s in res.json()]
```

### Implementation Steps
1. Add mock AI service fixture in conftest.py
2. Add test_ai_chat_create_session
3. Add test_ai_chat_invalid_session (404 on wrong session_id)
4. Add test_ai_sessions_user_isolation
5. Add test_ai_delete_session (including message cascade)
6. Add test for empty AI key scenario

### Estimated Effort
Medium (2 hours)

### Priority
Medium

### Expected Benefits
- AI endpoint regression protection
- Session isolation verified
- Error paths covered

### Confidence
High

---

## 3. Test Passwords Do Not Meet Validation Rules

### Current Situation
Test data uses passwords like `"pass123"` and `"pass456"`, which do meet the current rules (6+ chars, has letter, has number). But as password rules get strengthened (see security improvements), these passwords will fail registration.

### Problem
- Future password policy changes will break existing tests
- Test passwords are weak (6 chars, no uppercase, no special chars)
- Tests rely on specific hardcoded credentials that must be updated manually for each policy change
- No centralized test password factory

### Impact
Maintainability

### Recommended Improvement
Create a test password factory that generates compliant passwords:
```python
# conftest.py
TEST_PASSWORD = "TestPass123!@"

def _register_and_login(client, email, password=TEST_PASSWORD):
    ...
```

### Implementation Steps
1. Add `TEST_PASSWORD` constant to conftest.py
2. Update all `_register_and_login` calls and inline registrations to use the constant
3. Ensure the password meets all current and planned rules

### Estimated Effort
Low (15 min)

### Priority
Medium

### Expected Benefits
- One change updates all test passwords
- Compliant with strengthened policies
- Readable test code

### Confidence
High

---

## 4. No Tests for Notification Endpoints

### Current Situation
No tests exist for:
- `GET /notifications/` -- list notifications
- `PATCH /notifications/{id}/read` -- mark as read
- `POST /notifications/read-all` -- mark all read
- `DELETE /notifications/{id}` -- delete notification

### Problem
- User isolation for notifications is untested
- CRUD operations have no regression coverage
- Edge cases (read-all with empty list, delete nonexistent) untested

### Impact
Reliability

### Recommended Improvement
Add notification tests:
```python
def test_notifications_user_isolation(client, auth_headers, second_auth_headers):
    # Create a notification via DB for User A
    from app.models import Notification
    from app.database import get_session
    # ... (or use the actual notification endpoint if one exists to create them)

    res = client.get("/notifications/", headers=auth_headers)
    assert res.status_code == 200

def test_mark_all_read(client, auth_headers):
    res = client.post("/notifications/read-all", headers=auth_headers)
    assert res.status_code == 200
```

### Implementation Steps
1. Add test_notifications_list for authenticated user
2. Add test_notifications_user_isolation
3. Add test_mark_read
4. Add test_mark_all_read
5. Add test_delete_notification

### Estimated Effort
Low (1 hour)

### Priority
Low

### Expected Benefits
- Notification isolation verified
- CRUD test coverage

### Confidence
High

---

## 5. No Tests for Token Refresh and Blacklist Flow

### Current Situation
```python
# test_auth.py -- no test for refresh token flow
# No test for using a blacklisted token
```

### Problem
- The refresh token mechanism is critical for UX but untested
- Token blacklisting after logout is untested (security feature)
- No verification that an old refresh token stops working after rotation

### Impact
Security, Reliability

### Recommended Improvement
Add tests:
```python
def test_token_refresh(client, auth_headers):
    # Login to get refresh token
    login_res = client.post("/auth/login", data={
        "username": "authuser@example.com", "password": "pass123",
    })
    refresh_token = login_res.json()["refresh_token"]

    # Use refresh token to get new tokens
    res = client.post("/auth/refresh", json={"refresh_token": refresh_token})
    assert res.status_code == 200
    assert "access_token" in res.json()
    assert "refresh_token" in res.json()

def test_blacklisted_token_rejected(client, auth_headers):
    # Logout (blacklists current token)
    client.post("/auth/logout", headers=auth_headers)
    # Same token should now be rejected
    res = client.get("/auth/me", headers=auth_headers)
    assert res.status_code == 401
```

### Implementation Steps
1. Add test_token_refresh -- verify old + new token exchange
2. Add test_blacklisted_token_rejected
3. Add test_refresh_with_blacklisted_token
4. Add test_logout_ends_session

### Estimated Effort
Low (30 min)

### Priority
Medium

### Expected Benefits
- Refresh flow validated
- Blacklist security enforced

### Confidence
High
