# Implementation Roadmap

## Phase 1 — Critical (Week 1-2)

| # | Task | Impact | Effort | Dependencies |
|---|------|--------|--------|-------------|
| 1 | CI/CD Pipeline (GitHub Actions) | Prevents broken code deployment | 1 day | GitHub repo setup |
| 2 | Sentry Error Monitoring | Detect production failures | 0.5 day | Sentry account |
| 3 | Frontend Unit Tests (Vitest) | Prevent regressions | 2 days | Test framework setup |
| 4 | E2E Tests (Playwright) | Validate full user flows | 3 days | Vitest + test data |
| 5 | MCP Servers (Filesystem, GitHub, PostgreSQL) | Improve dev tooling | 0.5 day | GitHub token |
| 6 | Dependency Scanning (Dependabot + pip/npm audit) | Catch vulnerable packages | 0.5 day | CI/CD pipeline |
| 7 | Pre-commit Hooks (Husky + lint-staged) | Enforce code quality | 0.5 day | — |
| 8 | Update outdated docs & agents | Reduce confusion | 0.5 day | — |

**Phase 1 Total:** ~8 days

---

## Phase 2 — High Value (Week 3-4)

| # | Task | Impact | Effort | Dependencies |
|---|------|--------|--------|-------------|
| 9 | Redis Caching + Rate Limit Persistence | Scale to multiple instances | 1 day | Docker compose update |
| 10 | OAuth Social Login (Google, GitHub) | Increase signup conversion | 2 days | Auth service updates |
| 11 | SAST Scanning (Bandit, Semgrep) | Find code-level vulnerabilities | 0.5 day | CI/CD pipeline |
| 12 | Cloud File Storage (S3/Cloudinary) | Persistent uploads | 1 day | Cloud account |
| 13 | Claude Workflows (code review, arch, deploy) | Multi-agent automation | 1 day | Workflow API knowledge |
| 14 | CSRF Protection | Security hardening | 0.5 day | — |
| 15 | Structured Logging (JSON format) | Better debugging | 0.5 day | — |

**Phase 2 Total:** ~6.5 days

---

## Phase 3 — Improvements (Week 5-6)

| # | Task | Impact | Effort | Dependencies |
|---|------|--------|--------|-------------|
| 16 | Shared TypeScript types from OpenAPI | Frontend/backend contract safety | 1 day | OpenAPI completeness |
| 17 | API versioning documentation | Clear API evolution strategy | 0.5 day | — |
| 18 | Performance Audit skill (Lighthouse CI) | Core Web Vitals tracking | 1 day | CI/CD |
| 19 | Database Optimization skill | Query performance guides | 0.5 day | — |
| 20 | Security Audit skill | Security best practices | 0.5 day | — |
| 21 | Archive legacy agents | Reduce clutter | 0.25 day | — |

**Phase 3 Total:** ~3.75 days

---

## Phase 4 — Optimization (Week 7-8)

| # | Task | Impact | Effort | Dependencies |
|---|------|--------|--------|-------------|
| 22 | Background Task Queue (ARQ/Celery) | Async task processing | 2 days | Redis |
| 23 | Load balancing + multi-instance | Horizontal scaling | 2 days | Docker + reverse proxy |
| 24 | DB connection pool tuning | Query performance | 0.5 day | Load test data |
| 25 | Full API docs with examples | Developer experience | 1 day | — |
| 26 | Complete Setup/Deployment Guide | Onboarding | 1 day | — |

**Phase 4 Total:** ~6.5 days

---

## Total Timeline: ~8 weeks (with 1 developer)

## Key Dependencies
- Phases are sequential (Phase 2 needs Phase 1 CI/CD)
- Items within a phase can run in parallel
- Cloud accounts needed: Sentry, GitHub Actions, S3/Cloudinary
- `frontend.md` and `backend.md` should be updated early (Phase 1)
