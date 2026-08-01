"""Tests for API key management and key-authenticated endpoints."""

import pytest


def test_create_api_key(client, auth_headers):
    res = client.post("/api/v1/api-keys?name=TestKey", headers=auth_headers)
    assert res.status_code == 200
    data = res.json()
    assert data["name"] == "TestKey"
    assert "key" in data
    assert data["key"].startswith("ntk_")
    assert "id" in data
    assert "created_at" in data


def test_list_api_keys_masked(client, auth_headers):
    """Listed keys must have a masked preview, not the full key."""
    client.post("/api/v1/api-keys?name=MyKey", headers=auth_headers)

    res = client.get("/api/v1/api-keys", headers=auth_headers)
    assert res.status_code == 200
    keys = res.json()
    assert len(keys) >= 1
    key = keys[0]
    assert key["name"] == "MyKey"
    assert "key_preview" in key
    assert key["key_preview"].endswith("...")
    assert "key" not in key  # full key must not be exposed in listing


def test_use_api_key_to_access_tasks(client, auth_headers):
    """Authenticate via X-API-Key and list tasks."""
    create_res = client.post("/api/v1/api-keys?name=TaskAccessKey", headers=auth_headers)
    api_key = create_res.json()["key"]

    # Create a task via JWT first
    client.post("/tasks/", json={
        "title": "API Key Task", "status": "todo", "priority": "medium",
        "date": "2026-06-20", "time": "10:00",
    }, headers=auth_headers)

    # List tasks using API key
    res = client.get("/api/v1/tasks", headers={"X-API-Key": api_key})
    assert res.status_code == 200
    tasks = res.json()
    assert len(tasks) >= 1
    titles = [t["title"] for t in tasks]
    assert "API Key Task" in titles


def test_use_api_key_to_create_task(client, auth_headers):
    """Create a task via the API-key-protected endpoint."""
    create_res = client.post("/api/v1/api-keys?name=CreateKey", headers=auth_headers)
    api_key = create_res.json()["key"]

    res = client.post("/api/v1/tasks", json={
        "title": "Created via API Key", "status": "todo", "priority": "high",
        "date": "2026-06-25", "time": "15:00",
    }, headers={"X-API-Key": api_key})
    assert res.status_code == 200
    data = res.json()
    assert data["title"] == "Created via API Key"


def test_invalid_api_key_returns_401(client):
    res = client.get("/api/v1/tasks", headers={"X-API-Key": "ntk_invalid"})
    assert res.status_code == 401


def test_missing_api_key_header_returns_401(client):
    """FastAPI's Header(..., alias='X-API-Key') raises 422 when header is missing."""
    res = client.get("/api/v1/tasks")
    assert res.status_code in (401, 422)  # 422 = FastAPI validation, 401 = custom handler


def test_delete_api_key(client, auth_headers):
    create_res = client.post("/api/v1/api-keys?name=DeleteMe", headers=auth_headers)
    key_id = create_res.json()["id"]

    res = client.delete(f"/api/v1/api-keys/{key_id}", headers=auth_headers)
    assert res.status_code == 200

    # Verify deletion
    list_res = client.get("/api/v1/api-keys", headers=auth_headers)
    ids = [k["id"] for k in list_res.json()]
    assert key_id not in ids


def test_cannot_delete_other_users_api_key(client, auth_headers, second_auth_headers):
    """User A creates a key; User B cannot delete it."""
    create_res = client.post("/api/v1/api-keys?name=UserAKey", headers=auth_headers)
    key_id = create_res.json()["id"]

    res = client.delete(f"/api/v1/api-keys/{key_id}", headers=second_auth_headers)
    assert res.status_code == 404


def test_rate_limit(client, auth_headers, monkeypatch):
    """API key rate limiter blocks after threshold (monkeypatched to 2)."""
    from app.routers import api as api_module
    monkeypatch.setattr(api_module, "_API_RATE_LIMIT", 2)

    create_res = client.post("/api/v1/api-keys?name=RateLimitKey", headers=auth_headers)
    api_key = create_res.json()["key"]
    headers = {"X-API-Key": api_key}

    # First request: OK
    assert client.get("/api/v1/tasks", headers=headers).status_code == 200

    # Second request: OK
    assert client.get("/api/v1/tasks", headers=headers).status_code == 200

    # Third request: rate limited
    res = client.get("/api/v1/tasks", headers=headers)
    assert res.status_code == 429
    assert "rate limit" in res.json()["detail"].lower()
