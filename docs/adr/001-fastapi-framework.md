# ADR 001: FastAPI Backend Framework

**Date:** 2026-06-26

## Context
Need a high-performance async Python backend for a real-time productivity app with AI integration.

## Decision
Use **FastAPI** with **SQLModel** (SQLAlchemy-based ORM) and **PostgreSQL**.

## Rationale
- FastAPI provides native async support, automatic OpenAPI docs, and Pydantic validation
- SQLModel combines SQLAlchemy + Pydantic for reduced boilerplate
- PostgreSQL is battle-tested, supports JSON/array columns, and has excellent async drivers
- Python ecosystem for AI/ML integration (Gemini SDK)

## Consequences
- Async endpoints require careful session management
- SQLite fallback added for development without PostgreSQL
- Alembic for schema migrations (currently partial — see ADR 003)
