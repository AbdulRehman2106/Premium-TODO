"""Tests for authentication endpoints: register, login, OTP, password change."""

import pytest
from datetime import datetime, timedelta, timezone
from sqlmodel import select
from app.models import OTP
from conftest import TEST_PASSWORD

def test_register(client):
    res = client.post("/auth/register", json={
        "email": "test@example.com",
        "password": TEST_PASSWORD,
        "full_name": "Test User",
    })
    assert res.status_code == 200
    data = res.json()
    assert data["email"] == "test@example.com"
    assert data["full_name"] == "Test User"
    assert "id" in data
    assert "password" not in data

def test_register_duplicate(client):
    client.post("/auth/register", json={
        "email": "dup@example.com", "password": TEST_PASSWORD,
    })
    res = client.post("/auth/register", json={
        "email": "dup@example.com", "password": TEST_PASSWORD,
    })
    assert res.status_code == 400
    assert "already registered" in res.json()["detail"].lower()

def test_login_success(client):
    client.post("/auth/register", json={
        "email": "login@example.com", "password": TEST_PASSWORD, "full_name": "Login",
    })
    res = client.post("/auth/login", data={
        "username": "login@example.com", "password": TEST_PASSWORD,
    })
    assert res.status_code == 200
    data = res.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"

def test_login_wrong_password(client):
    client.post("/auth/register", json={
        "email": "wrong@example.com", "password": TEST_PASSWORD,
    })
    res = client.post("/auth/login", data={
        "username": "wrong@example.com", "password": "WrongPass99!",
    })
    assert res.status_code == 400
    assert "incorrect" in res.json()["detail"].lower()

def test_login_nonexistent(client):
    res = client.post("/auth/login", data={
        "username": "nobody@example.com", "password": TEST_PASSWORD,
    })
    assert res.status_code == 400

def test_me_authenticated(client, auth_headers):
    res = client.get("/auth/me", headers=auth_headers)
    assert res.status_code == 200
    assert res.json()["email"] == "authuser@example.com"

def test_me_without_token_returns_401(client):
    res = client.get("/auth/me")
    assert res.status_code == 401

def test_change_password(client, auth_headers):
    res = client.post(
        f"/auth/change-password?old_password={TEST_PASSWORD}&new_password=NewPass789!",
        headers=auth_headers,
    )
    assert res.status_code == 200

    res = client.post("/auth/login", data={
        "username": "authuser@example.com", "password": "NewPass789!",
    })
    assert res.status_code == 200

def test_change_password_wrong_old(client, auth_headers):
    res = client.post(
        "/auth/change-password?old_password=WrongPass1!&new_password=NewPass789!",
        headers=auth_headers,
    )
    assert res.status_code == 400

# ─── OTP tests ──────────────────────────────────────────────────────────

def test_otp_send_and_verify(client, session):
    """Full OTP send → DB retrieval → verify flow."""
    email = "otpuser@example.com"
    client.post("/auth/register", json={
        "email": email, "password": TEST_PASSWORD, "full_name": "OTP User",
    })

    res = client.post(f"/auth/send-otp?email={email}&purpose=verify")
    assert res.status_code == 200
    assert res.json()["status"] == "success"

    otp = session.exec(
        select(OTP).where(OTP.email == email, OTP.purpose == "verify")
    ).first()
    assert otp is not None, "OTP should be persisted in the DB"
    assert otp.used is False

    res = client.post(
        f"/auth/verify-otp?email={email}&code={otp.code}&purpose=verify"
    )
    assert res.status_code == 200
    assert res.json()["status"] == "success"

    session.expire_all()
    refreshed = session.exec(
        select(OTP).where(OTP.email == email, OTP.purpose == "verify")
    ).first()
    assert refreshed.used is True

def test_otp_invalid_code(client, session):
    """Verifying with a wrong code should fail."""
    email = "otpinvalid@example.com"
    client.post("/auth/register", json={
        "email": email, "password": TEST_PASSWORD, "full_name": "Invalid OTP",
    })

    client.post(f"/auth/send-otp?email={email}&purpose=verify")

    res = client.post(f"/auth/verify-otp?email={email}&code=000000&purpose=verify")
    assert res.status_code == 400
    assert "invalid" in res.json()["detail"].lower()

def test_otp_rate_limit(client, session):
    """OTP send is rate-limited to once per 60 seconds."""
    email = "otpratelimit@example.com"
    client.post("/auth/register", json={
        "email": email, "password": TEST_PASSWORD, "full_name": "Rate Limit OTP",
    })

    res = client.post(f"/auth/send-otp?email={email}&purpose=verify")
    assert res.status_code == 200

    res = client.post(f"/auth/send-otp?email={email}&purpose=verify")
    assert res.status_code == 429

def test_otp_expired(client, session):
    """An expired OTP should be rejected."""
    email = "otpexpired@example.com"
    client.post("/auth/register", json={
        "email": email, "password": TEST_PASSWORD, "full_name": "Expired OTP",
    })

    client.post(f"/auth/send-otp?email={email}&purpose=verify")

    otp = session.exec(
        select(OTP).where(OTP.email == email, OTP.purpose == "verify")
    ).first()
    assert otp is not None
    otp.expires_at = datetime.now(timezone.utc).replace(tzinfo=None) - timedelta(minutes=1)
    session.add(otp)
    session.commit()
    session.expire_all()

    res = client.post(
        f"/auth/verify-otp?email={email}&code={otp.code}&purpose=verify"
    )
    assert res.status_code == 400
    assert "expired" in res.json()["detail"].lower()

def test_otp_forgot_password_flow(client, session):
    """Full forgot-password flow using reset-purpose OTP."""
    email = "forgotpw@example.com"
    password = "Original123!"
    new_password = "NewPass123!@"

    client.post("/auth/register", json={
        "email": email, "password": password, "full_name": "Forgot PW",
    })

    client.post(f"/auth/send-otp?email={email}&purpose=reset")

    otp = session.exec(
        select(OTP).where(OTP.email == email, OTP.purpose == "reset")
    ).first()
    assert otp is not None

    res = client.post(
        f"/auth/forgot-password?email={email}&code={otp.code}&new_password={new_password}"
    )
    assert res.status_code == 200

    res = client.post("/auth/login", data={
        "username": email, "password": new_password,
    })
    assert res.status_code == 200

    res = client.post("/auth/login", data={
        "username": email, "password": password,
    })
    assert res.status_code == 400
