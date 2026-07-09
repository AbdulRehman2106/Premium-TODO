# External Integrations

## Current Status

Partial

## Recommendation Type

Improvement + New Addition

## Why Needed

Only Google Gemini AI integrated. Missing critical integrations: OAuth providers for social login, Redis for caching/rate limiting, Sentry for error tracking, file storage persistence.

## Business Benefits

- Social login reduces signup friction
- Persistent storage enables file sharing features
- Error tracking improves reliability perception

## Technical Benefits

- Redis enables session sharing, rate limiting, caching
- OAuth reduces password management burden
- Cloud storage enables file sharing and persistence

## Priority

High

## Components Needed

1. **Redis** — caching, rate limit persistence, WebSocket pub/sub
2. **OAuth providers** — Google, GitHub login
3. **Sentry** — error monitoring
4. **Cloud file storage** — S3/Cloudinary for persistent uploads

## Complexity

Medium-High

## Setup Guide

```python
# Redis integration
import redis.asyncio as redis
redis_client = redis.from_url(f"redis://{os.getenv('REDIS_HOST', 'localhost')}:6379")

# OAuth with google-auth
from google.oauth2 import id_token
from google.auth.transport import requests
```

```yaml
# docker-compose addition
redis:
  image: redis:7-alpine
  ports:
    - "6379:6379"
```

## Risks

- Redis adds operational complexity
- OAuth requires managing client secrets
- Cloud storage costs scale with usage

## Alternatives

- Upstash (serverless Redis, no ops)
- Auth0 (managed auth with social login)

## Estimated ROI

High — OAuth alone can increase signup conversion by 30-40%

## Confidence

High
