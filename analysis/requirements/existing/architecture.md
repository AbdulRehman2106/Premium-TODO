# Architecture Overview

## Stack
- **Frontend:** Next.js 16 (App Router) + TypeScript + Tailwind CSS v4 + Framer Motion
- **Backend:** FastAPI + SQLModel + PostgreSQL (SQLite fallback)
- **AI:** Google Gemini (google-genai SDK)
- **Mobile:** Expo/React Native
- **Auth:** JWT (python-jose) with refresh tokens + token blacklisting
- **State:** Zustand (frontend)
- **API Pattern:** REST + WebSocket

## Strengths
- ✅ Modern Next.js App Router with strong component separation
- ✅ Comprehensive backend with auth, teams, projects, notifications, AI
- ✅ Automatic DB fallback (PostgreSQL → SQLite)
- ✅ Dockerized backend with docker-compose
- ✅ PWA support with service worker
- ✅ Rich UI with 3D, animations, multiple themes
- ✅ WebSocket for real-time updates

## Weaknesses
- ❌ No CI/CD pipeline
- ❌ No frontend tests
- ❌ No end-to-end tests despite having Playwright skill
- ❌ MCP servers not configured for dev tooling
- ❌ No monitoring or error tracking
- ❌ Rate limiting is in-memory (lost on restart, not shared across instances)
- ❌ SMTP email requires environment config — no fallback
- ❌ File storage is local (not persistent across deploys)
- ❌ No TypeScript types shared between frontend/backend
- ❌ No API versioning strategy beyond /api/v1/ prefix
- ❌ No structured logging beyond basic print()
- ❌ Backend.md doc outdated (references Node.js/Express instead of FastAPI)
