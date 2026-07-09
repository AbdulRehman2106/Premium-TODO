# Architecture Analysis — Architecture Overview

## Current Stack
```
Frontend: Next.js 16 (App Router) → FastAPI → PostgreSQL/SQLite
                                       ↓
                                  Google Gemini AI
                                       ↓
                                  SMTP (Email)
```

## Deployment
- Docker single-stage build
- Single uvicorn process (--reload)
- No reverse proxy
- No CI/CD

## Key Architecture Decisions
- **Dual DB:** PostgreSQL primary with automatic SQLite fallback
- **Auth:** JWT access + refresh tokens with blacklist
- **State:** Zustand frontend state, no server cache
- **AI:** Google Gemini with 6-model fallback chain
- **Realtime:** WebSocket (in-memory connection manager)
- **Background:** Daemon thread with sleep(3600)

## Weaknesses
1. 838-line monolithic main.py
2. In-memory state (rate limiting, WS connections, scheduler)
3. No deployment topology
4. Secrets in .env committed
5. No CI/CD pipeline
6. No error monitoring
7. Duplicate state stores (taskStore.ts + store.ts)
