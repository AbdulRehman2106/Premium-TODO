# Documentation

## Current Status

Partial

## Recommendation Type

Improvement

## Why Needed

- `backend.md` is outdated (references Node.js/Express instead of actual FastAPI)
- No API documentation beyond OpenAPI auto-generated docs
- No setup/architecture/deployment guides
- `frontend.md` was initial plan but may not reflect current state

## Business Benefits

- Faster onboarding for new developers
- Clear deployment instructions
- API documentation for third-party consumers

## Technical Benefits

- Centralized architecture decisions (ADRs)
- Standardized setup process
- Troubleshooting guide reduces support burden

## Priority

Medium

## Required Documents

1. **Setup Guide** — Prerequisites, env vars, running locally
2. **Architecture Guide** — System design, key decisions, data flow
3. **API Guide** — Authentication, endpoints, examples (beyond OpenAPI)
4. **Deployment Guide** — Docker, CI/CD, environment setup
5. **Troubleshooting Guide** — Common issues and solutions

## Complexity

Low

## Setup Guide (Outline)

```markdown
# Setup Guide

## Prerequisites
- Python 3.11+
- Node.js 20+
- PostgreSQL 15 (optional — SQLite fallback)

## Environment Variables
Copy `.env.example` to `.env` and configure:
- SECRET_KEY
- GEMINI_API_KEY
- SMTP_* (email)
- DB_HOST / POSTGRES_*

## Running
1. Backend: `cd backend && python -m uvicorn app.main:app --reload`
2. Frontend: `cd frontend && npm run dev`
```

## Risks

- Documentation drifts from code if not maintained

## Alternatives

- Auto-generate from OpenAPI spec (for API docs)
- README-driven development (document first, implement second)

## Estimated ROI

Medium — saves onboarding time, reduces support questions

## Confidence

Medium
