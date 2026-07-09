# Monitoring & Observability

## Current Status

Missing

## Recommendation Type

New Addition

## Why Needed

No error tracking, performance monitoring, or logging infrastructure. Production errors go undetected until users report them. No way to debug issues post-deployment.

## Business Benefits

- Detect and fix issues before users notice
- Data-driven performance optimization
- SLA monitoring and reporting capability

## Technical Benefits

- Automatic error capture with full context
- Performance bottleneck identification
- Usage analytics for feature planning
- Structured logging for debugging

## Priority

High

## Components Needed

1. **Sentry** — error tracking (frontend + backend)
2. **Structured logging** (Python logging → JSON format for log aggregators)
3. **Health check endpoints** (`/health`, `/health/db`, `/health/ai`)
4. **Frontend performance monitoring** (Web Vitals, Core Web Vitals)

## Complexity

Low (Sentry SDK integration ≈ half day)

## Setup Guide

```python
# Backend: sentry_sdk integration
import sentry_sdk
sentry_sdk.init(
    dsn=os.getenv("SENTRY_DSN"),
    traces_sample_rate=1.0,
    environment=os.getenv("ENV", "development")
)
```

```typescript
// Frontend: Sentry + Web Vitals
import * as Sentry from "@sentry/nextjs";
Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  tracesSampleRate: 1.0,
});
```

## Risks

- Sentry costs scale with event volume
- Over-monitoring can impact performance

## Alternatives

- Datadog / New Relic (more expensive)
- OpenTelemetry (open standard, more setup work)
- Self-hosted Sentry (free but operational overhead)

## Estimated ROI

High — critical for debugging production issues

## Confidence

High
