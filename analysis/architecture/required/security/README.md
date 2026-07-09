# Security Hardening

## Current Status
Basic auth exists (JWT, bcrypt, OTP). No CSRF, no SAST, no dependency scanning, secrets in .env.

## Recommendation Type
Improvement + New Addition

## Why Needed
Active credential leak, no CSRF protection, open upload endpoint, no audit trail

## Priority
Critical

## Components
1. Remove .env from repo, rotate secrets
2. CSRF protection middleware
3. SAST scanning (Bandit, CodeQL)
4. Dependency scanning (Dependabot, pip-audit, npm audit)
5. Security headers (CSP, HSTS, X-Frame-Options)
6. Audit logging table for sensitive operations
7. Input sanitization for markdown/chat content

## Complexity
Medium

## Estimated ROI
Very High — prevent data breaches and security incidents
