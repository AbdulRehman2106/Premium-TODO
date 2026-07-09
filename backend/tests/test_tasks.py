"""Tests for task CRUD endpoints and user-level isolation."""

from uuid import uuid4


def test_create_task(client, auth_headers):
    res = client.post("/tasks/", json={
        "title": "Test Task",
        "description": "A task for testing",
        "status": "todo",
        "priority": "high",
        "date": "2026-06-20",
        "time": "14:00",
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
        "date": "2026-06-20", "time": "10:00",
    }, headers=auth_headers)
    client.post("/tasks/", json={
        "title": "Task B", "status": "in-progress", "priority": "urgent",
        "date": "2026-06-21", "time": "12:00",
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
        "date": "2026-06-20", "time": "09:00",
    }, headers=auth_headers)
    task_id = create.json()["id"]

    res = client.patch(f"/tasks/{task_id}", json={
        "status": "done",
        "priority": "high",
    }, headers=auth_headers)
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "done"
    assert data["priority"] == "high"


def test_delete_task(client, auth_headers):
    create = client.post("/tasks/", json={
        "title": "Delete Me", "status": "todo", "priority": "medium",
        "date": "2026-06-20", "time": "08:00",
    }, headers=auth_headers)
    task_id = create.json()["id"]

    res = client.delete(f"/tasks/{task_id}", headers=auth_headers)
    assert res.status_code == 200

    get_res = client.get("/tasks/", headers=auth_headers)
    ids = [t["id"] for t in get_res.json()]
    assert task_id not in ids


def test_cannot_access_other_user_task(client, auth_headers, second_auth_headers):
    """User A creates a task; User B must not be able to read / update / delete it."""
    # User A creates a task
    create = client.post("/tasks/", json={
        "title": "User A Task", "status": "todo", "priority": "medium",
        "date": "2026-06-20", "time": "10:00",
    }, headers=auth_headers)
    assert create.status_code == 200
    task_id = create.json()["id"]

    # User B tries to update it
    res = client.patch(f"/tasks/{task_id}", json={
        "status": "done",
    }, headers=second_auth_headers)
    assert res.status_code == 404

    # User B tries to delete it
    res = client.delete(f"/tasks/{task_id}", headers=second_auth_headers)
    assert res.status_code == 404

    # User B's task list must not include User A's task
    b_tasks = client.get("/tasks/", headers=second_auth_headers)
    b_ids = [t["id"] for t in b_tasks.json()]
    assert task_id not in b_ids


def test_task_not_found(client, auth_headers):
    """A non-existent task ID returns 404."""
    fake_id = str(uuid4())
    res = client.patch(f"/tasks/{fake_id}", json={"status": "done"}, headers=auth_headers)
    assert res.status_code == 404


def test_create_task_minimal(client, auth_headers):
    """Task with only required fields should succeed."""
    res = client.post("/tasks/", json={
        "title": "Minimal Task",
        "date": "2026-06-20",
        "time": "00:00",
    }, headers=auth_headers)
    assert res.status_code == 200
    assert res.json()["title"] == "Minimal Task"
