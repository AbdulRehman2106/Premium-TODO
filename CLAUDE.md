# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Architecture & Structure
- **Frontend (Next.js App Router):** 
  - UI is highly cinematic and interactive using Tailwind CSS, shadcn/ui, Framer Motion, and React-Three-Fiber.
  - State management uses Zustand and TanStack React Query.
  - Forms use `react-hook-form` + `zod`.
  - Next.js is configured with TypeScript (`frontend/tsconfig.json`).
- **Backend (FastAPI):**
  - High-performance API using FastAPI, SQLModel (Prisma initially planned but currently using SQLModel/psycopg2), and Python.
  - Core entry point: `backend/app/main.py`.
  - Database: PostgreSQL (with volatile fallback if DB is down) via SQLModel/Alembic.
  - JWT Authentication is implemented (`backend/app/auth.py`).
  - AI Service integration for task generation and chatting is implemented (`backend/app/ai_service.py`) via Google GenAI (`google-genai`).

## Common Commands

### Development
Start the full stack (Frontend Next.js + Backend Uvicorn) concurrently:
```bash
cd frontend && npm run dev
```
Alternatively, run them separately:
```bash
# Frontend
cd frontend && npm run dev

# Backend
cd backend && python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### Build & Lint
```bash
# Build frontend
cd frontend && npm run build

# Lint frontend
cd frontend && npm run lint
```

### Testing Backend
Tests are written in Python with pytest/standard unittest:
```bash
cd backend && python test_chat.py
# Or other test scripts like test_task_add.py
```