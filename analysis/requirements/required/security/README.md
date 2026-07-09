# Security Hardening

## Current Status

Partial

## Recommendation Type

Improvement

## Why Needed

Basic auth exists (JWT, bcrypt, OTP) but no dependency scanning, SAST, CSRF protection, or audit logging. SECRET_KEY validation exists but environment config is fragile.

## Business Benefits

- Protect user data and PII
- Compliance readiness (GDPR)
- Reduce attack surface

## Technical Benefits

- Automated vulnerability detection
- Audit trail for security events
- Rate limiting persistence across restarts

## Priority

High

## Components Needed

1. **Dependency scanning** (pip-audit / npm audit / Dependabot)
2. **SAST Scanning** (Semgrep / Bandit for Python)
3. **CSRF Protection** (required for cookie-based auth)
4. **Audit Logging** (track sensitive operations)
5. **Rate limiting** (persistent, not in-memory)
6. **CORS hardening** (move from `localhost:3000` to env var)
7. **Secrets rotation** (key rotation endpoint)

## Complexity

Medium

## Setup Guide

```bash
# Dependency scanning
pip install pip-audit
pip-audit

# SAST
pip install bandit
bandit -r backend/app/

# Frontend security audit
npm audit
```

## Risks

- Security scanning adds CI time
- False positives from SAST tools require triage

## Alternatives

- Snyk (commercial but comprehensive)
- GitHub CodeQL (free for public repos)

## Estimated ROI

High — prevent data breaches and security incidents

## Confidence

High
