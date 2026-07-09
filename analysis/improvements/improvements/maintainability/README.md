# Maintainability Improvements

## 1. Cross-Store Dynamic Import in api.ts -- Workaround for a Cycle

### Current Situation
```typescript
export async function apiFetch(path: string, options: RequestInit = {}) {
  const { useAuthStore } = await import("@/stores/authStore");
  const token = useAuthStore.getState().token;
  ...
}
```

### Problem
- Dynamic import (`await import(...)`) defeats module-level tree-shaking and caching
- This pattern is a workaround for a circular dependency that doesn't actually exist at build time
- Every call to `apiFetch` triggers an async module load (even though the module is likely cached by the bundler, the `await` keyword still creates a microtask)
- If the module fails to load (network error in edge environments), apiFetch errors with "Failed to fetch dynamically imported module"
- TypeScript can't statically verify the import path

### Impact
Maintainability, Performance

### Recommended Improvement
Pass the token as a parameter instead of importing authStore:
```typescript
export async function apiFetch(path: string, token?: string | null, options: RequestInit = {}) {
  const headers: Record<string, string> = { ... };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  ...
}
```
Update callers to pass token from their context:
```typescript
const { token } = useAuthStore.getState();
await apiFetch("/tasks/", token, { ... });
```

### Implementation Steps
1. Change signature: `apiFetch(path, token?, options?)`
2. Remove the dynamic import
3. Update all callers in taskStore, authStore (for logout), etc.
4. Ensure all callers have access to the token

### Estimated Effort
Low (1 hour)

### Priority
Medium

### Expected Benefits
- No dynamic imports
- Type-safe token passing
- Easier testing (no need to mock authStore)

### Confidence
High

---

## 2. TaskStore mergeGuestTasks Uses Raw fetch Instead of apiFetch

### Current Situation
```typescript
mergeGuestTasks: async (token: string) => {
  for (const task of guestTasks) {
    const res = await fetch(`${API_URL}/tasks/`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(toSnakeCase(task)),
    });
    if (res.ok) merged++;
  }
}
```

### Problem
- Inconsistent API call pattern -- most calls use `apiFetch` but mergeGuestTasks uses raw `fetch`
- No error handling -- `catch { /* skip failed */ }` silently swallows all errors
- No 401 handling -- if the token expires during merge (many tasks), later merges fail silently
- Sequential loop -- merges tasks one-by-one with no batching or concurrency
- No timeout -- a slow endpoint blocks the merge for many seconds

### Impact
Maintainability, UX

### Recommended Improvement
Use apiFetch and add batch endpoint to backend:
```typescript
mergeGuestTasks: async (token: string) => {
  try {
    const res = await apiFetch("/tasks/batch-merge", token, {
      method: "POST",
      body: JSON.stringify({ tasks: guestTasks.map(toSnakeCase) }),
    });
    if (res.ok) {
      const result = await res.json();
      saveToStorage([]);
      return result;
    }
  } catch (err) {
    console.error("Batch merge failed, falling back to individual:", err);
    // Fall back to sequential
  }
}
```
Or add concurrency with Promise.allSettled:
```typescript
const results = await Promise.allSettled(
  guestTasks.map(task =>
    apiFetch("/tasks/", token, {
      method: "POST",
      body: JSON.stringify(toSnakeCase(task)),
    }).then(r => r.ok ? 1 : 0)
  )
);
```

### Implementation Steps
1. Replace raw fetch with apiFetch (once refactored to accept token param)
2. Use Promise.allSettled with concurrency limit for parallel merge
3. Add proper error counting
4. Consider backend batch endpoint for performance

### Estimated Effort
Low (30 min)

### Priority
Low

### Expected Benefits
- Consistent API pattern
- Faster merge with parallel requests
- Proper error handling

### Confidence
High

---

## 3. TasksPage -- 180-Line Component With Mixed Concerns

### Current Situation
`frontend/app/dashboard/tasks/page.tsx` is 455 lines with:
- Filter state management (7 useState calls)
- Filter save/load/manage logic (4 handler functions)
- Task sorting logic
- Column distribution logic
- Pagination logic
- Rendering 4 columns of task cards
- Load more button
- Header with sort/filter controls

### Problem
- Single file handles data fetching (via store), state management, business logic, and rendering
- Cannot reuse filter/sort logic across other pages (e.g., projects)
- Difficult to unit test filter/sort behavior in isolation
- Component is tightly coupled to the specific column UI layout

### Impact
Maintainability

### Recommended Improvement
Extract filter/sort logic into a custom hook:
```typescript
// hooks/useTaskFilters.ts
export function useTaskFilters(tasks: Task[]) {
  const [sortBy, setSortBy] = useState<SortBy>("date");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");

  const filteredTasks = useMemo(() => { ... }, [tasks, statusFilter, priorityFilter]);
  const sortedTasks = useMemo(() => { ... }, [filteredTasks, sortBy, sortOrder]);

  return { filteredTasks, sortedTasks, sortBy, setSortBy, ... };
}

// hooks/useSavedFilters.ts
export function useSavedFilters() {
  const [savedFilters, setSavedFilters] = useState<SavedFilter[]>([]);
  const refreshSavedFilters = () => setSavedFilters(getSavedFilters());
  // ... save, load, rename, delete
  return { savedFilters, refreshSavedFilters, save, load, rename, delete };
}
```

### Implementation Steps
1. Create `hooks/useTaskFilters.ts` with filter/sort/pagination logic
2. Create `hooks/useSavedFilters.ts` with saved-filters management
3. Extract column distribution into a `useTaskColumns` hook
4. Refactor TasksPage to use hooks and stay under 150 lines
5. Extract TaskCard as a separate component

### Estimated Effort
Medium (2 hours)

### Priority
Medium

### Expected Benefits
- Reusable filter/sort logic
- Testable in isolation
- Easier page maintenance

### Confidence
High

---

## 4. AuthCard.tsx -- 534-Line Monolithic Component

### Current Situation
`AuthCard.tsx` contains:
- Animation constants (stagger, fadeUp)
- MagneticButton component
- TiltCard component
- PasswordStrength component
- GlowInput component
- OTPInput component
- Shake component
- TypingParticles component
- SuccessCheck component
- AuthOption component
- Main AuthCard component (300+ lines)

### Problem
- 8 sub-components defined inside or alongside the main component file
- No separation between presentational components and logic
- Mixing layout, animation, form logic, and API calls
- Hard to test individual pieces

### Impact
Maintainability

### Recommended Improvement
Extract sub-components to their own files:
```
features/auth/components/
├── AuthCard.tsx          (main component, ~150 lines)
├── MagneticButton.tsx
├── TiltCard.tsx
├── PasswordStrength.tsx
├── GlowInput.tsx
├── OTPInput.tsx
├── Shake.tsx
├── TypingParticles.tsx
├── SuccessCheck.tsx
└── AuthOption.tsx
```

### Implementation Steps
1. Create individual component files
2. Export from each file
3. Import into AuthCard
4. Verify functionality

### Estimated Effort
Low (30 min)

### Priority
Low

### Expected Benefits
- Single-responsibility components
- Reusable animation primitives
- Easier to test

### Confidence
High
