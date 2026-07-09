# CI/CD Deployment Pipeline

## Current Status

Missing

## Recommendation Type

New Addition

## Why Needed

No CI/CD pipeline exists. All changes must be manually deployed. No automated quality gates, no build verification, no test execution before merges.

## Business Benefits

- Faster iteration with automated deployments
- Reduced risk of broken code reaching production
- Consistent build and test environment

## Technical Benefits

- Automatically lint, type-check, test, and build on every push
- Prevent merging code that breaks build
- Standardize deployment process

## Priority

Critical

## Components Needed

1. **GitHub Actions workflow** (lint → test → build → deploy)
2. **Pre-commit hooks** (Husky + lint-staged)
3. **Environment-specific configs** (dev/staging/production)
4. **Health check endpoints** for deployment verification

## Complexity

Medium

## Setup Guide

```yaml
# .github/workflows/ci.yml
name: CI
on: [push, pull_request]
jobs:
  backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Setup Python
        uses: actions/setup-python@v5
        with: { python-version: '3.11' }
      - run: pip install -r backend/requirements.txt
      - run: pytest backend/

  frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Setup Node
        uses: actions/setup-node@v4
        with: { node-version: '20' }
      - run: cd frontend && npm ci
      - run: cd frontend && npm run lint
      - run: cd frontend && npm run build
```

## Risks

- Docker layer caching needed to avoid slow builds
- Database migration handling in CI

## Alternatives

- GitLab CI / CircleCI (GitHub Actions preferred for tight GitHub integration)

## Estimated ROI

High — prevents broken builds from reaching production

## Confidence

High
