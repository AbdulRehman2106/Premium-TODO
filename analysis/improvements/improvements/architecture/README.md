# Architecture Improvements

## 1. Dead Store Reference in TaskBoard3D -- Broken Import Chain

### Current Situation
`frontend/components/three/TaskBoard3D.tsx` imports from `@/lib/store`:
```typescript
import { useAppStore, Task } from '@/lib/store';
```
The `lib/store.ts` file exists but defines a `Task` type with fields (`category`, `subtasks`) that don't match the actual `Task` type in `taskStore.ts`. `useAppStore` is a legacy Zustand store that was replaced by `authStore`, `taskStore`, `uiStore`, and `gamificationStore`.

### Problem
- TaskBoard3D references a store type that conflicts with the actual Task model
- The `category` field on the 3D task card (`task.category`) is always `undefined` in practice
- The 3D board cannot display real user data because the store reference is broken
- This component is effectively dead code despite being a visually prominent feature

### Impact
Functionality, Maintainability

### Recommended Improvement
Refactor TaskBoard3D to use `useTaskStore` instead of the legacy `useAppStore`:
```typescript
import { useTaskStore, Task } from '@/stores/taskStore';
```

### Implementation Steps
1. Replace all `useAppStore()` references with `useTaskStore()`
2. Remove `category` and `subtasks` fields from the 3D rendering (or map them from `tags`)
3. Replace `viewMode`, `selectedTask` state with local component state or uiStore
4. Delete the legacy `lib/store.ts` if nothing else references it
5. Verify the 3D board renders with actual user tasks

### Estimated Effort
Medium (1-2 hours)

### Priority
High

### Expected Benefits
- 3D task board displays real data
- Removes confusing duplicate store reference
- Type safety restored

### Risks
- Component may have been intentionally orphaned; verify before completing migration

### Confidence
High

---

## 2. AI Service Initialization at Module Level -- Startup Failure on Missing API Key

### Current Situation
In `backend/app/main.py`:
```python
ai_service = AIService()
```
AIService is instantiated at module-import time, before the application lifespan handler runs. The constructor calls `genai.Client(api_key=self.api_key)` even if `GEMINI_API_KEY` is not set.

### Problem
- If GEMINI_API_KEY is unset, the app crashes at import time, not at request time
- Tests importing `app.main` (via `from app.main import app`) trigger AI service init
- Cannot start backend without AI service configured, even if AI features aren't used
- Forces developers to set GEMINI_API_KEY for basic backend development

### Impact
Developer Experience, Deployability

### Recommended Improvement
Lazy-initialize AIService only when first used:
```python
ai_service: AIService | None = None

def get_ai_service() -> AIService:
    global ai_service
    if ai_service is None:
        ai_service = AIService()
    return ai_service
```

### Implementation Steps
1. Replace module-level `ai_service = AIService()` with `ai_service: AIService | None = None`
2. Add `get_ai_service()` factory function with lazy init
3. Update AI endpoints to call `get_ai_service()` instead of using the global
4. Update AIService constructor to handle `api_key=None` gracefully

### Estimated Effort
Low (30 min)

### Priority
High

### Expected Benefits
- Backend starts without GEMINI_API_KEY
- Tests don't trigger AI init
- AI endpoints return proper error when key is missing

### Confidence
High

---

## 3. Store Cross-Dependencies via getState() -- Implicit Coupling Without Type Safety

### Current Situation
Multiple Zustand stores access each other through `.getState()`:
```typescript
// taskStore.ts accesses authStore and gamificationStore
const { token, isGuest } = useAuthStore.getState();
useGamificationStore.getState().completeTask();

// api.ts dynamically imports authStore at runtime
const { useAuthStore } = await import("@/stores/authStore");
```

### Problem
- Circular dependency risk -- api.ts importing authStore at runtime is a workaround for a cycle
- No compile-time checking that accessed stores exist or have expected methods
- Makes unit testing harder -- every store test potentially needs all stores mounted
- `apiFetch()` does a dynamic import on every call, defeating module caching

### Impact
Maintainability, Testability

### Recommended Improvement
Create an event bus or use middleware for cross-store communication:
```typescript
// Option 1: Extract token dependency
// api.ts should accept token as parameter instead of importing authStore

export async function apiFetch(path: string, token?: string | null, options: RequestInit = {}) {
  const headers = { ... };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  ...
}

// Option 2: Use Zustand subscribe for cross-store reactions
useAuthStore.subscribe((state) => {
  if (state.token) useTaskStore.getState().fetchTasks();
});
```

### Implementation Steps
1. Refactor `apiFetch` to accept `token` as parameter from the caller
2. Update all callers to pass `token` from their own store access
3. Remove dynamic import from api.ts
4. Replace direct getState() calls in taskStore with store subscription pattern

### Estimated Effort
Medium (2 hours)

### Priority
Medium

### Expected Benefits
- No circular dependencies
- Testable without mounting all stores
- Better tree-shaking

### Confidence
High
