# Existing Integrations Inventory

## External Service Integrations

| Integration | Status | Details |
|-------------|--------|---------|
| Google Gemini AI | ✅ | AI chat & task analysis via `ai_service.py` |
| Email (SMTP) | ⚠ Partial | Gmail SMTP configured; skipped if unset |
| PostgreSQL | ✅ | Primary database (with SQLite fallback) |
| WebSocket | ✅ | Real-time notifications (in-memory only) |

## Missing Integrations

| Integration | Purpose | Priority |
|-------------|---------|----------|
| ❌ Redis | Caching, rate limiting persistence, pub/sub | High |
| ❌ OAuth Providers (Google, GitHub) | Social login | High |
| ❌ File Storage (S3/Cloudinary) | Persistent file uploads | Medium |
| ❌ Error Tracking (Sentry) | Production error monitoring | High |
| ❌ CI/CD Platform (GitHub Actions) | Automated pipeline | High |
| ❌ Push Notifications (FCM/APNs) | Mobile notifications | Medium |
