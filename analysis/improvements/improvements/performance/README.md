# Performance Improvements

## 1. Tasks Page Filter/Sort Computations Not Memoized Properly

### Current Situation
```typescript
const columns = React.useMemo(() => {
  // ...filter and sort 50+ tasks into 4 columns
}, [filteredTasks, sortBy, sortOrder]);
```
The `columns` useMemo depends on `filteredTasks`, which is computed inline (not memoized):
```typescript
const filteredTasks = tasks.filter((t) => {
  if (statusFilter !== "all" && getTaskStatus(t) !== statusFilter) return false;
  if (priorityFilter !== "all" && t.priority !== priorityFilter) return false;
  return true;
});
```

### Problem
- Every render recomputes `filteredTasks` (filtering + calling `getTaskStatus` which calls `parseISO` and `isPast` for date comparison)
- Then `useMemo` runs again with the new `filteredTasks` reference (object identity changes)
- Memoization is defeated because `filteredTasks` is always a new array reference
- Four calls to `sortTasks()` per render (one per column) -- each creates a `[...taskList].sort()` copy
- Pagination (`displayColumns`) adds another full pass of filtering
- Users with 100+ tasks see noticeable lag on filter/sort changes

### Impact
Performance

### Recommended Improvement
Memoize `filteredTasks` too and avoid recreating arrays:
```typescript
const filteredTasks = useMemo(() => {
  return tasks.filter((t) => {
    if (statusFilter !== "all" && getTaskStatus(t) !== statusFilter) return false;
    if (priorityFilter !== "all" && t.priority !== priorityFilter) return false;
    return true;
  });
}, [tasks, statusFilter, priorityFilter]);

const columns = useMemo(() => {
  const raw = {
    todo: filteredTasks.filter((t) => getTaskStatus(t) === "todo"),
    // ...
  };
  return {
    todo: sortTasks(raw.todo, sortBy, sortOrder),
    // ...
  };
}, [filteredTasks, sortBy, sortOrder]);
```

### Implementation Steps
1. Wrap `filteredTasks` in `useMemo` with proper deps
2. Update `sortTasks` to accept params instead of closing over state
3. Move `getTaskStatus` outside the component (pure function)
4. Avoid recreating `displayColumns` -- use slice instead of filter on already-sorted data

### Estimated Effort
Low (30 min)

### Priority
Medium

### Expected Benefits
- Faster filter/sort interaction
- Reduced re-renders
- Better performance with 200+ tasks

### Confidence
High

---

## 2. getTaskStatus Called Multiple Times Per Task Per Render

### Current Situation
```typescript
const getTaskStatus = (task: Task) => {
  if (task.status === "done") return "done";
  if (task.date && task.time) {
    const dueDateTime = parseISO(`${task.date}T${task.time}`);
    const past = isPast(dueDateTime);
    if (past) return "expired";
  }
  return task.status === "in-progress" ? "pending" : "todo";
};
```
This function is called:
1. In `filteredTasks` filter (once per task)
2. In `columns` for column assignment (once per filtered task per column -- actually filtered by it too)
3. Effectively O(3n) calls per render where n = task count

### Problem
- `parseISO` and `isPast` are relatively expensive date operations
- For 200 tasks, that's 600+ date parse operations per render
- `isPast` compares against the current time -- not cached
- Date string concatenation (`task.date + "T" + task.time`) creates new strings each call

### Impact
Performance

### Recommended Improvement
Memoize the status computation per task or compute once:
```typescript
const taskStatusMap = useMemo(() => {
  const map = new Map<string, string>();
  for (const task of tasks) {
    map.set(task.id, getTaskStatus(task));
  }
  return map;
}, [tasks]);
```

### Implementation Steps
1. Create `taskStatusMap` as a memoized Map
2. Replace `getTaskStatus(task)` calls with `taskStatusMap.get(task.id)`
3. This saves ~O(2n) calls per render

### Estimated Effort
Low (15 min)

### Priority
Low

### Expected Benefits
- Fewer date parsing operations
- Linear instead of O(n*2) computation

### Confidence
High

---

## 3. WebSocket Client Sends to Single User via Loop -- Inefficient for Many Connections

### Current Situation
```python
async def send_to_user(self, user_id: str, message: dict):
    if user_id in self.active:
        for ws in self.active[user_id]:
            try:
                await ws.send_json(message)
            except:
                pass
```

### Problem
- Silent `except: pass` hides broken connections -- never cleaned up
- If a user has 3 open tabs, each failed send is silently ignored
- Stale connections accumulate in `self.active` but are never removed
- The `except: pass` masks the real error -- no logging of failed sends

### Impact
Performance, Reliability

### Recommended Improvement
Log send failures and clean up dead connections:
```python
async def send_to_user(self, user_id: str, message: dict):
    if user_id not in self.active:
        return
    dead = []
    for ws in self.active[user_id]:
        try:
            await ws.send_json(message)
        except Exception as e:
            logger.warning(f"WS send failed for user {user_id}: {e}")
            dead.append(ws)
    for ws in dead:
        self.active[user_id].remove(ws)
    if not self.active[user_id]:
        del self.active[user_id]
```

### Implementation Steps
1. Track dead connections during send
2. Clean them up after send attempt
3. Log send failures at WARNING level
4. Add periodic cleanup of stale connections

### Estimated Effort
Low (30 min)

### Priority
Medium

### Expected Benefits
- Dead connections cleaned up
- Visible failure logging
- Memory leak prevention

### Confidence
High

---

## 4. Password Strength Calculator Runs on Every Keystroke (AuthCard)

### Current Situation
```typescript
function PasswordStrength({ password }: { password: string }) {
  const calc = () => {
    let score = 0;
    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return score;
  };
  const score = calc();
```

### Problem
- On every keystroke (keyboard input), `calc()` runs 6 regex tests
- `PasswordStrength` re-renders even when password length hasn't changed meaningfully
- The score calculation is synchronous and fast, but the issue is unnecessary re-renders
- The component receives `password` as prop and recomputes even if only unrelated state changes

### Impact
Performance

### Recommended Improvement
Memoize the score:
```typescript
const score = useMemo(() => {
  let s = 0;
  if (password.length >= 8) s++;
  if (password.length >= 12) s++;
  if (/[A-Z]/.test(password)) s++;
  if (/[a-z]/.test(password)) s++;
  if (/[0-9]/.test(password)) s++;
  if (/[^A-Za-z0-9]/.test(password)) s++;
  return s;
}, [password]);
```

### Implementation Steps
1. Wrap `score` calculation in `useMemo` with `[password]` dependency
2. Compute `pct` and `label` from the memoized score

### Estimated Effort
Low (10 min)

### Priority
Low

### Expected Benefits
- Slightly reduced computation on keystroke
- Proper React memoization pattern

### Confidence
High

---

## 5. jspdf and jspdf-autotable Are Dependencies But Appear Unused

### Current Situation
`package.json` lists:
```json
"jspdf": "^4.2.1",
"jspdf-autotable": "^5.0.8",
```

### Problem
- No import of `jspdf` or `jspdf-autotable` found in the codebase (grep confirms no usage)
- Both packages bundle to ~150KB+ minified
- Being loaded (or at least bundled) on every page despite no usage
- If unused, they add to the bundle size unnecessarily
- If planned for future use, they should be lazy-loaded

### Impact
Performance (bundle size)

### Recommended Improvement
Remove unused dependencies:
```bash
npm uninstall jspdf jspdf-autotable
```
If PDF export is planned, add with dynamic import:
```typescript
const generatePDF = async () => {
  const { jsPDF } = await import("jspdf");
  // ...
};
```

### Implementation Steps
1. Confirm no import of jspdf exists (`grep -r "jspdf" frontend/app/ frontend/components/ frontend/lib/ frontend/features/`)
2. Remove from package.json and node_modules
3. If needed later, add with dynamic import pattern

### Estimated Effort
Low (10 min)

### Priority
Medium

### Expected Benefits
- ~150KB reduction in bundle size
- Faster initial load

### Confidence
High

---

## 6. react-quill Loaded But MarkdownEditor Uses Simple Textarea

### Current Situation
- `react-quill` is a dependency (~100KB minified)
- The actual `MarkdownEditor` component uses a basic `<Textarea>` with a markdown preview toggle
- No Quill/rich-text editor is actually used anywhere in the app

### Problem
- 100KB+ library listed as dependency but never imported
- Increases `npm install` time and `node_modules` size
- Could confuse developers (which editor to use?)

### Impact
Performance (bundle overhead)

### Recommended Improvement
Remove `react-quill` from dependencies:
```bash
npm uninstall react-quill
```

### Implementation Steps
1. Confirm no imports of `react-quill` exist
2. Remove from package.json

### Estimated Effort
Low (5 min)

### Priority
Medium

### Expected Benefits
- 100KB less dependency weight
- Smaller node_modules
- No confusing duplicate editor option

### Confidence
High
