# Architecture Improvements

## Current Status

Partial

## Recommendation Type

Improvement

## Why Needed

Architecture works but has several production-readiness gaps: no API versioning strategy beyond `/api/v1/` prefix, no shared types between frontend/backend, no caching layer, single-process backend, and outdated `backend.md` referencing wrong tech stack.

## Business Benefits

- Scalable to production traffic
- Shared types prevent contract mismatches
- API versioning enables backward-compatible evolution

## Technical Benefits

- **API Versioning** — `/api/v1/` for public, `/api/v2/` for future
- **Shared Types** — OpenAPI → TypeScript generation
- **Caching** — Redis for AI responses, task data
- **Async Workers** — Background task processing (Celery/ARQ)
- **Load Balancing** — Multiple backend instances behind reverse proxy

## Priority

Medium

## Specific Improvements

### 1. Shared Types Generator
```bash
# Generate TypeScript types from OpenAPI schema
# Using openapi-typescript
npm install -D openapi-typescript
npx openapi-typescript http://localhost:8000/openapi.json -o frontend/lib/api-types.ts
```

### 2. API Versioning Strategy
- `/api/v1/*` — current public endpoints (API key auth)
- `/api/v2/*` — future enhanced endpoints
- Keep JWT endpoints at `/auth/*`, legacy support via version header

### 3. Background Task Worker
- Move recurring task processing to a separate worker process
- Use ARQ (Redis-based task queue) for scheduled tasks
- Enable email notifications to be sent async

## Complexity

Medium

## Risks

- API versioning adds complexity for internal endpoints
- Shared type generation requires OpenAPI schema completeness

## Alternatives

- graffle for type-safe API client generation
- tRPC for end-to-end type safety (would require backend rewrite)

## Estimated ROI

Medium — improves developer experience and contract safety

## Confidence

Medium
