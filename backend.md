# Backend — FastAPI

## Overview

Production-grade REST API for the Neural TODO platform.

- **Framework:** FastAPI (Python 3.11+)
- **Database:** PostgreSQL (primary) with automatic SQLite fallback
- **Auth:** JWT access/refresh tokens + bcrypt + API keys (SHA-256)
- **AI:** Google Gemini via `google-genai` SDK with tool-calling
- **ORM:** SQLModel (SQLAlchemy)
- **Container:** Docker + Docker Compose (PostgreSQL + backend)

## Quick Start

```bash
cd backend
pip install -r requirements.txt
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

## Architecture

```
backend/
├── app/
│   ├── main.py            # App bootstrap, WebSocket, error handlers
│   ├── routers/            # Domain routers
│   │   ├── auth.py         # register, login, logout, refresh, OTP
│   │   ├── tasks.py        # Task CRUD
│   │   ├── projects.py     # Project CRUD
│   │   ├── teams.py        # Team CRUD + membership
│   │   ├── notifications.py# Notifications CRUD
│   │   ├── ai.py           # AI chat + analysis
│   │   └── api.py          # Upload + API key management
│   ├── models.py           # SQLModel definitions
│   ├── auth.py             # JWT helpers
│   ├── database.py         # Engine + session
│   ├── ai_service.py       # Gemini integration
│   ├── services.py         # Service singletons
│   └── exceptions.py       # Custom errors + logger
├── tests/
│   ├── conftest.py         # Fixtures + test password
│   ├── test_auth.py
│   ├── test_tasks.py
│   ├── test_api_keys.py
│   └── test_main.py        # Integration tests
├── alembic/                # DB migrations
├── Dockerfile
├── docker-compose.yml
└── requirements.txt
```

## API Endpoints

| Group | Prefix | Auth |
|-------|--------|------|
| Auth | `/auth/*` | None / JWT |
| Tasks | `/tasks/*` | JWT |
| Projects | `/projects/*` | JWT |
| Teams | `/teams/*` | JWT |
| Notifications | `/notifications/*` | JWT |
| AI | `/ai/*` | JWT |
| Upload | `/upload` | JWT |
| API Keys | `/api/v1/api-keys` | JWT |
| Public API | `/api/v1/tasks` | API Key |
| Health | `/health` | None |
| WebSocket | `/ws/{user_id}` | JWT (query param) |

## Environment Variables

See `.env.example` for all required variables.

## Tests

```bash
cd backend
python -m pytest tests/ -v
```
