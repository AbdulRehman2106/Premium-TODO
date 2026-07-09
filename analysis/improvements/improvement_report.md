# Project Improvement Report (Phase 2)

## Scoring Summary

| Dimension | Score | Key Issues |
|-----------|-------|------------|
| **Architecture Quality** | 55/100 | Dead store reference (TaskBoard3D uses legacy store), AI service init crashes at import, cross-store dynamic import cycles, no router separation |
| **Code Quality** | 48/100 | Bare except catches hiding errors, silent error swallowing, 455-line page components, 534-line AuthCard, hardcoded mock data in production components |
| **Performance** | 38/100 | Unused jspdf (-150KB) and react-quill (-100KB), memoization defeated by stale closure, 3x redundant status computations, WS dead-connection leak |
| **Security** | 42/100 | Unauthenticated file upload, OTP brute force with no rate limiting, forgot-password parameters in query string (log leakage), WS connection not re-validated after logout |
| **Testing** | 20/100 | Tests not isolated (shared DB state), no AI endpoint tests, no notification tests, no token refresh/blacklist tests, test passwords will break with policy changes |
| **Documentation** | 30/100 | No .env.example, no Docker Compose, no version-pinned requirements, no backend linting config, no pre-commit hooks |
| **Developer Experience** | 35/100 | Dynamic import in api.ts on every call, no pre-commit hooks, no version pins in requirements, missing env config discovery |
| **Maintainability** | 40/100 | 6 cosmetic/production components with mock data (SmartSummary, UserPresence, MentionSystem, CommandPalette task creation, FocusMode timer drift, VelocityChart static data) |
| **Frontend Quality** | 45/100 | Broken 3D task display (undefined category), mock data in 3+ components, alert() used instead of real task creation, keyboard inaccessibility on task cards |

**Overall Health Score: 43/100** -- Significant code quality and security issues exist alongside functional-but-fragile components. The gap between "looks impressive" (3D, animations) and "works correctly" (broken WS, mock data, silent error hiding) is large.

## Comparison With Phase 1 Report

Phase 1 scored **72/100** improvement potential across 28 findings focused on architecture, testing, and high-level gaps. This Phase 2 analysis finds **42 new improvements** focused on file-level code quality -- the project's actual health is lower than Phase 1 suggested because many components have superficial implementations beneath polished UIs.

## Improvement Inventory: 42 Findings

### Critical (5)
| # | Improvement | Category | File |
|---|-------------|----------|------|
| 1 | Bare except catches hide DB errors -- endpoints return empty arrays silently | Backend | main.py |
| 2 | Unauthenticated file upload -- no auth, no size limit, no type validation | Security | main.py |
| 3 | OTP brute force -- no rate limiting on verify-otp endpoint | Security | main.py |
| 4 | TaskBoard3D uses legacy store with non-existent category field | Frontend | TaskBoard3D.tsx |
| 5 | CommandPalette uses alert() instead of creating real tasks | Frontend | CommandPalette.tsx |

### High Priority (12)
| # | Improvement | Category | File |
|---|-------------|----------|------|
| 6 | get_team missing auth -- unauthenticated team data access | Security | main.py |
| 7 | Forgot-password OTP + new password in query strings (log leakage) | Security | main.py |
| 8 | WebSocket stale connections never cleaned up -- memory leak | Backend | main.py |
| 9 | AI service init at module level crashes app when API key missing | Architecture | main.py / ai_service.py |
| 10 | Tests share DB state -- not isolated, order-dependent | Testing | conftest.py |
| 11 | No mock data in test conftest for AI endpoints | Testing | conftest.py |
| 12 | No unique constraint on TeamMember(team_id, user_id) | Database | models.py |
| 13 | Task card edit/delete buttons invisible to keyboard users | Accessibility | tasks/page.tsx |
| 14 | SmartSummary shows hardcoded text -- not connected to AI | Frontend | SmartSummary.tsx |
| 15 | Dynamic import in apiFetch defeats caching, adds microtask overhead | Architecture | api.ts |
| 16 | In-memory rate limit store grows unbounded | Backend | main.py |
| 17 | ChatMessage has no CASCADE -- fragile manual deletion | Database | models.py |

### Medium Priority (15)
| # | Improvement | Category | File |
|---|-------------|----------|------|
| 18 | TasksPage 455-line component -- extract hooks | Maintainability | tasks/page.tsx |
| 19 | Task.filter/sort memoization defeated by stale closure | Performance | tasks/page.tsx |
| 20 | getTaskStatus called 3x per task per render | Performance | tasks/page.tsx |
| 21 | No .env.example file | DX | (missing) |
| 22 | No Docker Compose | DX | (missing) |
| 23 | No backend linting config (ruff/pyproject.toml) | DX | (missing) |
| 24 | No pre-commit hooks | DX | (missing) |
| 25 | jspdf + react-quill unused -- ~250KB wasted bundle | Performance | package.json |
| 26 | FocusMode timer drifts with setInterval | Frontend | FocusMode.tsx |
| 27 | UserPresence hardcoded mock data | Frontend | UserPresence.tsx |
| 28 | MentionSystem has no @mention logic | Frontend | MentionSystem.tsx |
| 29 | Tags stored as JSON string -- not DB-queryable | Database | models.py |
| 30 | No index on ChatSession.user_id | Database | models.py |
| 31 | AuthCard shows Username field on login (not used) | UX | AuthCard.tsx |
| 32 | No confirmation dialog for Delete All tasks | UX | tasks/page.tsx |

### Low Priority (10)
| # | Improvement | Category | File |
|---|-------------|----------|------|
| 33 | PasswordStrength recalculates on every keystroke without memo | Performance | AuthCard.tsx |
| 34 | MarkdownEditor minHeight applied twice (class + inline style) | UX | MarkdownEditor.tsx |
| 35 | AuthCard error shows "Network error" -- unhelpful | UX | AuthCard.tsx |
| 36 | NewTaskModal flashes empty form before edit data loads | UX | NewTaskModal.tsx |
| 37 | AuthCard has 8 sub-components in one file | Maintainability | AuthCard.tsx |
| 38 | No test coverage for notification endpoints | Testing | (missing) |
| 39 | No test coverage for token refresh/blacklist | Testing | (missing) |
| 40 | Test passwords shared constant needed | Testing | conftest.py |
| 41 | TasksPage sort toggle has confusing aria-label | Accessibility | tasks/page.tsx |
| 42 | Color-only priority bar -- colorblind inaccessible | Accessibility | tasks/page.tsx |

## Priority Matrix

```
                    HIGH EFFORT
                        │
    Docker Compose ─────┤──── Router split (Phase 1)
    Hooks extraction ───┤──── Tags migration (ARRAY)
                        │
LOW VALUE ──────────────┼───────────── HIGH VALUE
                        │
    Color-only bar ─────┤──── Bare except fixes ⭐
    AuthCard split ─────┤──── OTP brute force fix ⭐
    FocusMode drift ────┤──── File upload auth ⭐
                        │
                    LOW EFFORT
```

## Quick Wins (Under 30 Minutes)
1. Remove bare except blocks from 5 endpoints -- stop silent error hiding
2. Add auth to file upload endpoint
3. Add OTP verify rate limiting (3 lines, in-memory)
4. Add unique constraint to TeamMember
5. Add .env.example file
6. Replace CommandPalette alert() with store call
7. Remove jspdf and react-quill from package.json
8. Add CASCADE to ChatMessage.session_id
9. Hide username field on AuthCard login mode
10. Add focus-visible styles to task card buttons

## Week-Long Priorities
1. Fix all 5 critical issues (bare except, file upload auth, OTP brute force, TaskBoard3D store, CommandPalette)
2. Extract AuthCard sub-components + TasksPage hooks
3. Add Docker Compose + .env.example + linting configs
4. Write missing tests (AI, notification, token refresh, test isolation)
5. Migrate api.ts to parameter-based token (remove dynamic import)
