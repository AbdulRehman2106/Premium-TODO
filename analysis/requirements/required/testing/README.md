# Testing Infrastructure

## Current Status

Partial

## Recommendation Type

New Addition + Improvement

## Why Needed

- Zero frontend tests despite complex 3D UI, auth flows, and state management
- No E2E tests despite having Playwright skill installed
- No test coverage thresholds enforced
- Backend tests exist but are minimal

## Business Benefits

- Prevent regressions in production
- Reduce manual QA time
- Increase confidence in deployments

## Technical Benefits

- Catch hydration errors in Next.js 16
- Validate WebSocket + real-time features
- Ensure auth flows work end-to-end
- Verify 3D rendering doesn't crash app

## Priority

Critical

## Use Cases

- Running tests before every commit
- CI gate: tests must pass before merge
- Coverage reports for all PRs

## Components Needed

1. **Vitest setup** for frontend (unit tests for stores, components, utils)
2. **Playwright E2E** suite (auth flows, task CRUD, dashboard)
3. **Test coverage configuration** (minimum 70% for critical paths)
4. **CI integration** to run on every push

## Complexity

Medium (Playwright + Vitest setup ≈ 1-2 days)

## Setup Guide

```bash
cd frontend
npm install -D vitest @testing-library/react @playwright/test
npx playwright install

# Add to package.json scripts:
# "test": "vitest",
# "test:e2e": "playwright test"
```

## Risks

- Playwright requires browser binaries (large CI setup)
- Flaky tests with 3D canvas components

## Alternatives

- Jest for unit tests (Vitest preferred for speed)
- Cypress for E2E (Playwright preferred for performance)

## Estimated ROI

Very High — catches errors before production, saves hours of manual testing

## Confidence

High
