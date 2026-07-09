# Deployment Infrastructure

## Current Status
No deployment configuration. Dev-only.

## Recommendation Type
New Addition

## Why Needed
No CI/CD, no reverse proxy, no TLS, no staging/prod parity

## Priority
Critical

## Components
1. Docker Compose (root-level) — PostgreSQL + backend + redis + frontend
2. Multi-stage Dockerfile — build stage + production stage
3. nginx configuration — reverse proxy, TLS, static files
4. GitHub Actions deploy workflow — CD to staging/production
5. Environment configuration — `.env.example`, documented vars

## Complexity
Medium

## Estimated ROI
High — automated deploys save hours and prevent errors
