# Architecture Implementation Roadmap

## Phase 1 — Critical (Week 1)

| # | Task | Effort | Risk if Skipped |
|---|------|--------|----------------|
| 1 | Remove .env from repo, rotate secrets | 0.5 day | Active credential leak |
| 2 | GitHub Actions CI (lint + test) | 1 day | Untrusted PRs |
| 3 | Sentry error monitoring | 0.5 day | Blind in production |
| 4 | Router separation (split main.py) | 1 day | Monolith grows unmaintainable |
| 5 | CSRF middleware | 0.5 day | Cross-site attack vector |
| 6 | Frontend Vitest setup | 2 days | Zero coverage |
| 7 | Add auth to /upload | 0.25 day | Open file upload |
| 8 | MCP servers (Filesystem, GitHub) | 0.5 day | Slower dev loop |

## Phase 2 — High Value (Week 2-3)

| # | Task | Effort |
|---|------|--------|
| 9 | Dependabot + pip-audit + npm audit | 0.5 day |
| 10 | SAST scanning (Bandit, CodeQL) | 0.5 day |
| 11 | Playwright E2E tests | 2 days |
| 12 | Redis + rate limit persistence | 1 day |
| 13 | OAuth social login (Google, GitHub) | 2 days |
| 14 | Health check endpoints | 0.25 day |
| 15 | CORS origin to env var | 0.25 day |

## Phase 3 — Improvements (Week 4-5)

| # | Task | Effort |
|---|------|--------|
| 16 | Structured JSON logging | 0.5 day |
| 17 | OpenAPI → TypeScript types | 1 day |
| 18 | Consolidate duplicate agents (3 pairs) | 0.5 day |
| 19 | Archive legacy agents (3) | 0.25 day |
| 20 | Multi-stage Docker build | 0.5 day |
| 21 | Docker Compose root-level (full stack) | 1 day |
| 22 | Update backend.md | 0.25 day |

## Phase 4 — Optimization (Week 6-7)

| # | Task | Effort |
|---|------|--------|
| 23 | nginx reverse proxy + TLS | 1 day |
| 24 | Celery/ARQ background tasks | 2 days |
| 25 | DB connection pool tuning | 0.5 day |
| 26 | Security headers middleware | 0.5 day |
| 27 | S3/Cloudinary file storage | 1 day |
| 28 | Audit logging table | 0.5 day |
| 29 | Claude Workflows (code-review, deploy) | 1 day |
| 30 | ADR documentation | 0.5 day |

**Total: ~23 days (1 developer)**
