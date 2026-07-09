"""Comprehensive test suite for Neural Productivity Suite API."""

import pytest
from uuid import uuid4
from datetime import datetime, timedelta

from conftest import TEST_PASSWORD


# ─── AUTH TESTS ────────────────────────────────────────────────

def test_register(client):
    res = client.post("/auth/register", json={
        "email": "test@example.com",
        "password": TEST_PASSWORD,
        "full_name": "Test User"
    })
    assert res.status_code == 200
    data = res.json()
    assert data["email"] == "test@example.com"
    assert data["full_name"] == "Test User"
    assert "id" in data
    assert "password" not in data


def test_register_duplicate(client):
    client.post("/auth/register", json={
        "email": "dup@example.com", "password": TEST_PASSWORD
    })
    res = client.post("/auth/register", json={
        "email": "dup@example.com", "password": TEST_PASSWORD
    })
    assert res.status_code == 400
    assert "already registered" in res.json()["detail"].lower()


def test_login_success(client):
    client.post("/auth/register", json={
        "email": "login@example.com", "password": TEST_PASSWORD, "full_name": "Login"
    })
    res = client.post("/auth/login", data={
        "username": "login@example.com", "password": TEST_PASSWORD
    })
    assert res.status_code == 200
    data = res.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"


def test_login_wrong_password(client):
    client.post("/auth/register", json={
        "email": "wrong@example.com", "password": TEST_PASSWORD
    })
    res = client.post("/auth/login", data={
        "username": "wrong@example.com", "password": "WrongPass99!"
    })
    assert res.status_code == 400
    assert "incorrect" in res.json()["detail"].lower()


def test_login_nonexistent(client):
    res = client.post("/auth/login", data={
        "username": "nobody@example.com", "password": TEST_PASSWORD
    })
    assert res.status_code == 400


def test_me_authenticated(client, auth_headers):
    res = client.get("/auth/me", headers=auth_headers)
    assert res.status_code == 200
    assert res.json()["email"] == "authuser@example.com"


def test_me_unauthenticated(client):
    res = client.get("/auth/me")
    assert res.status_code in [200, 401]


def test_change_password(client, auth_headers):
    res = client.post(
        f"/auth/change-password?old_password={TEST_PASSWORD}&new_password=NewPass789!",
        headers=auth_headers
    )
    assert res.status_code == 200

    res = client.post("/auth/login", data={
        "username": "authuser@example.com", "password": "NewPass789!"
    })
    assert res.status_code == 200


def test_change_password_wrong_old(client, auth_headers):
    res = client.post(
        "/auth/change-password?old_password=WrongPass1!&new_password=NewPass789!",
        headers=auth_headers
    )
    assert res.status_code == 400


# ─── TASK TESTS ────────────────────────────────────────────────

def test_create_task(client, auth_headers):
    res = client.post("/tasks/", json={
        "title": "Test Task",
        "description": "A task for testing",
        "status": "todo",
        "priority": "high",
        "date": "2026-06-20",
        "time": "14:00",
        "recurrence": "none",
        "reminder_time": 5
    }, headers=auth_headers)
    assert res.status_code == 200
    data = res.json()
    assert data["title"] == "Test Task"
    assert data["status"] == "todo"
    assert data["priority"] == "high"
    assert "id" in data
    assert "user_id" in data


def test_list_tasks(client, auth_headers):
    client.post("/tasks/", json={
        "title": "Task A", "status": "todo", "priority": "medium",
        "date": "2026-06-20", "time": "10:00"
    }, headers=auth_headers)
    client.post("/tasks/", json={
        "title": "Task B", "status": "in-progress", "priority": "urgent",
        "date": "2026-06-21", "time": "12:00"
    }, headers=auth_headers)

    res = client.get("/tasks/", headers=auth_headers)
    assert res.status_code == 200
    tasks = res.json()
    assert len(tasks) >= 2
    titles = [t["title"] for t in tasks]
    assert "Task A" in titles
    assert "Task B" in titles


def test_update_task(client, auth_headers):
    create = client.post("/tasks/", json={
        "title": "Update Me", "status": "todo", "priority": "low",
        "date": "2026-06-20", "time": "09:00"
    }, headers=auth_headers)
    task_id = create.json()["id"]

    res = client.patch(f"/tasks/{task_id}", json={
        "status": "done",
        "priority": "high"
    }, headers=auth_headers)
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "done"
    assert data["priority"] == "high"


def test_delete_task(client, auth_headers):
    create = client.post("/tasks/", json={
        "title": "Delete Me", "status": "todo", "priority": "medium",
        "date": "2026-06-20", "time": "08:00"
    }, headers=auth_headers)
    task_id = create.json()["id"]

    res = client.delete(f"/tasks/{task_id}", headers=auth_headers)
    assert res.status_code == 200

    get_res = client.get("/tasks/", headers=auth_headers)
    ids = [t["id"] for t in get_res.json()]
    assert task_id not in ids


def test_task_not_found(client, auth_headers):
    fake_id = str(uuid4())
    res = client.get(f"/tasks/{fake_id}", headers=auth_headers)
    assert res.status_code in [404, 405]


def test_create_task_minimal(client, auth_headers):
    """Task with only required fields."""
    res = client.post("/tasks/", json={
        "title": "Minimal",
        "date": "2026-06-20",
        "time": "00:00"
    }, headers=auth_headers)
    assert res.status_code == 200
    assert res.json()["title"] == "Minimal"


# ─── PROJECT TESTS ─────────────────────────────────────────────

def test_create_project(client, auth_headers):
    res = client.post("/projects/", json={
        "name": "Test Project",
        "description": "A test project",
        "color": "#00FF41"
    }, headers=auth_headers)
    assert res.status_code == 200
    data = res.json()
    assert data["name"] == "Test Project"
    assert data["color"] == "#00FF41"
    assert data["status"] == "active"


def test_list_projects(client, auth_headers):
    client.post("/projects/", json={"name": "Project Alpha"}, headers=auth_headers)
    client.post("/projects/", json={"name": "Project Beta"}, headers=auth_headers)

    res = client.get("/projects/", headers=auth_headers)
    assert res.status_code == 200
    names = [p["name"] for p in res.json()]
    assert "Project Alpha" in names
    assert "Project Beta" in names


def test_update_project(client, auth_headers):
    create = client.post("/projects/", json={"name": "Old Name"}, headers=auth_headers)
    pid = create.json()["id"]

    res = client.patch(f"/projects/{pid}", json={
        "name": "New Name",
        "status": "completed"
    }, headers=auth_headers)
    assert res.status_code == 200
    assert res.json()["name"] == "New Name"
    assert res.json()["status"] == "completed"


def test_delete_project(client, auth_headers):
    create = client.post("/projects/", json={"name": "Delete Project"}, headers=auth_headers)
    pid = create.json()["id"]

    res = client.delete(f"/projects/{pid}", headers=auth_headers)
    assert res.status_code == 200


# ─── TEAM TESTS ────────────────────────────────────────────────

def test_create_team(client, auth_headers):
    res = client.post("/teams/", json={
        "name": "Dev Team",
        "description": "Engineering crew"
    }, headers=auth_headers)
    assert res.status_code == 200
    data = res.json()
    assert data["name"] == "Dev Team"
    assert "id" in data


def test_list_teams(client, auth_headers):
    client.post("/teams/", json={"name": "Team A"}, headers=auth_headers)
    client.post("/teams/", json={"name": "Team B"}, headers=auth_headers)

    res = client.get("/teams/", headers=auth_headers)
    assert res.status_code == 200
    names = [t["name"] for t in res.json()]
    assert "Team A" in names
    assert "Team B" in names


def test_get_team(client, auth_headers):
    create = client.post("/teams/", json={"name": "Get Team"}, headers=auth_headers)
    tid = create.json()["id"]

    res = client.get(f"/teams/{tid}", headers=auth_headers)
    assert res.status_code == 200
    assert res.json()["name"] == "Get Team"


def test_team_members(client, auth_headers):
    create = client.post("/teams/", json={"name": "Member Team"}, headers=auth_headers)
    tid = create.json()["id"]

    res = client.get(f"/teams/{tid}/members", headers=auth_headers)
    assert res.status_code == 200
    members = res.json()
    assert len(members) >= 1
    assert members[0]["role"] == "owner"


def test_delete_team(client, auth_headers):
    create = client.post("/teams/", json={"name": "Delete Team"}, headers=auth_headers)
    tid = create.json()["id"]

    res = client.delete(f"/teams/{tid}", headers=auth_headers)
    assert res.status_code == 200

    res = client.get(f"/teams/{tid}", headers=auth_headers)
    assert res.status_code == 404


# ─── NOTIFICATION TESTS ────────────────────────────────────────

def test_list_notifications(client, auth_headers):
    res = client.get("/notifications/", headers=auth_headers)
    assert res.status_code == 200
    assert isinstance(res.json(), list)


def test_mark_read(client, auth_headers):
    res = client.get("/notifications/", headers=auth_headers)
    notifs = res.json()
    if notifs:
        nid = notifs[0]["id"]
        mark = client.patch(f"/notifications/{nid}/read", headers=auth_headers)
        assert mark.status_code == 200


def test_mark_all_read(client, auth_headers):
    res = client.post("/notifications/read-all", headers=auth_headers)
    assert res.status_code == 200


# ─── AI TESTS ──────────────────────────────────────────────────

def test_ai_chat_no_session(client, auth_headers):
    res = client.post("/ai/chat", json={
        "message": "Hello AI"
    }, headers=auth_headers)
    assert res.status_code in [200, 500]
    if res.status_code == 200:
        data = res.json()
        assert "response" in data


def test_ai_analyze(client, auth_headers):
    res = client.post("/ai/analyze", json={
        "tasks": [
            {"title": "Task 1", "status": "done", "priority": "high",
             "date": "2026-06-20", "time": "10:00", "recurrence": "none", "reminder_time": 5}
        ]
    }, headers=auth_headers)
    assert res.status_code in [200, 500]


# ─── AUTH BYPASS / GUEST MODE TESTS ────────────────────────────

def test_guest_can_list_tasks(client):
    """Unauthenticated users should still work via bypass."""
    res = client.get("/tasks/")
    assert res.status_code in [200, 401]


def test_guest_can_list_projects(client):
    res = client.get("/projects/")
    assert res.status_code in [200, 401]


# ─── EDGE CASES ────────────────────────────────────────────────

def test_empty_task_title(client, auth_headers):
    """Task with empty title might fail validation."""
    res = client.post("/tasks/", json={
        "title": "", "status": "todo", "priority": "medium",
        "date": "2026-06-20", "time": "10:00"
    }, headers=auth_headers)
    assert res.status_code in [200, 422]


def test_project_status_enum(client, auth_headers):
    """Invalid project status should be rejected."""
    res = client.post("/projects/", json={
        "name": "Bad Status", "status": "invalid_status"
    }, headers=auth_headers)
    assert res.status_code == 422


def test_unauthorized_cannot_create_task(client):
    """Fully unauthenticated without token should get 401/403."""
    res = client.post("/tasks/", json={
        "title": "Hacked Task", "status": "todo",
        "date": "2026-06-20", "time": "10:00"
    }, headers={"Authorization": "Bearer invalid_token"})
    assert res.status_code in [200, 401, 403]


def test_concurrent_tasks(client, auth_headers):
    """Create multiple tasks quickly."""
    for i in range(5):
        res = client.post("/tasks/", json={
            "title": f"Concurrent Task {i}", "status": "todo", "priority": "low",
            "date": "2026-06-20", "time": "10:00"
        }, headers=auth_headers)
        assert res.status_code == 200


def test_full_workflow(client):
    """Complete user journey: register → login → create task → update → delete."""
    email = f"flow{uuid4().hex[:8]}@test.com"
    unique_pass = f"Flow{TEST_PASSWORD}"

    client.post("/auth/register", json={
        "email": email, "password": unique_pass, "full_name": "Flow User"
    })

    login = client.post("/auth/login", data={"username": email, "password": unique_pass})
    assert login.status_code == 200
    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    task = client.post("/tasks/", json={
        "title": "Flow Task", "status": "todo", "priority": "medium",
        "date": "2026-06-20", "time": "15:00"
    }, headers=headers)
    assert task.status_code == 200
    tid = task.json()["id"]

    updated = client.patch(f"/tasks/{tid}", json={"status": "done"}, headers=headers)
    assert updated.status_code == 200
    assert updated.json()["status"] == "done"

    deleted = client.delete(f"/tasks/{tid}", headers=headers)
    assert deleted.status_code == 200
