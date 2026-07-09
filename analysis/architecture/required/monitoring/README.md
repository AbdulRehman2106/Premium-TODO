# Monitoring & Observability

## Current Status
None — no Sentry, no logging, no health checks, no metrics

## Recommendation Type
New Addition

## Why Needed
Production errors invisible, no debugging context, no performance data

## Priority
Critical

## Components
1. Sentry SDK (frontend + backend) — error tracking
2. Health check endpoints — `/health`, `/ready`
3. Structured JSON logging — for log aggregation
4. Web Vitals tracking — frontend performance monitoring

## Complexity
Low

## Estimated ROI
Very High — catch issues before users report them
