# ADR 002: Dual Database Strategy (PostgreSQL + SQLite)

**Date:** 2026-06-26

## Context
Need zero-infrastructure development experience while supporting production-grade PostgreSQL.

## Decision
Use **PostgreSQL as primary** with **automatic SQLite fallback** when PostgreSQL is unavailable.

## Implementation
- `database.py` probes PostgreSQL at startup (2s timeout)
- On failure, falls back to SQLite (`neural_volatile.db`)
- SQLModel.MetaData.create_all() runs on both databases

## Consequences
- SQLite lacks concurrent write support — fine for single-dev, not for production
- SQLite WAL mode not yet configured (causes "database is locked" under concurrent access)
- Need to add Alembic migration coverage for all tables
