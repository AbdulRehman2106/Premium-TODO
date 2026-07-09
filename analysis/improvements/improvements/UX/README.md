# UX Improvements

## 1. AuthCard Shows Username Field in Login Form (Not Used in Login)

### Current Situation
```tsx
{/* Username */}
<GlowInput icon={AtSign} label="Username" id="username" value={username}
  onChange={(e) => setUsername(e.target.value)} placeholder="@username" />

{/* Email */}
<GlowInput icon={Mail} label="Email" id="email" type="email" value={email}
  onChange={(e) => setEmail(e.target.value);} placeholder="you@example.com" required />
```

### Problem
- Username field is always rendered, even in login mode
- The login endpoint uses email only (`form_data.username` accepts email in the field)
- Username state is set but never sent to the API
- Users may try to log in with username, fail, and be confused
- Extra required-looking field adds cognitive load on login

### Impact
UX

### Recommended Improvement
Hide username field during login mode:
```tsx
{!isLogin && (
  <GlowInput icon={AtSign} label="Username" id="username" value={username}
    onChange={(e) => setUsername(e.target.value)} placeholder="@username" />
)}
```

### Implementation Steps
1. Wrap the Username GlowInput in `{!isLogin && ...}`
2. Test that signup still shows the field

### Estimated Effort
Low (5 min)

### Priority
Medium

### Expected Benefits
- Cleaner login form
- No user confusion about username vs email

### Confidence
High

---

## 2. No Confirmation Dialog Before Delete All Tasks

### Current Situation
```tsx
<Button
  variant="destructive"
  className="..."
  onClick={deleteAllTasks}
>
  <Trash2 className="h-4 w-4 mr-2" /> Delete All
</Button>
```
Clicking "Delete All" immediately deletes all tasks with no confirmation.

### Problem
- Irreversible action with no confirmation
- One accidental click removes all tasks
- No way to recover deleted tasks (no soft-delete/trash feature)
- Loading state doesn't exist -- button is always active

### Impact
UX

### Recommended Improvement
Add a confirmation dialog before proceeding:
```tsx
const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);

// In the button handler:
onClick={() => setConfirmDeleteAll(true)}

// Dialog:
<Dialog open={confirmDeleteAll} onOpenChange={setConfirmDeleteAll}>
  <DialogContent>
    <DialogTitle>Delete all tasks?</DialogTitle>
    <p>This action cannot be undone. All {tasks.length} tasks will be permanently deleted.</p>
    <div className="flex gap-2 justify-end">
      <Button variant="outline" onClick={() => setConfirmDeleteAll(false)}>Cancel</Button>
      <Button variant="destructive" onClick={() => { deleteAllTasks(); setConfirmDeleteAll(false); }}>
        Delete All
      </Button>
    </div>
  </DialogContent>
</Dialog>
```

### Implementation Steps
1. Add confirmation dialog state
2. Wrap delete action in confirmation
3. Show task count in the warning message
4. Add loading state during deletion

### Estimated Effort
Low (30 min)

### Priority
Medium

### Expected Benefits
- Prevents accidental data loss
- Professional UX pattern for destructive actions

### Confidence
High

---

## 3. NewTaskModal Opens in Edit Mode Without Data -- Flashing Empty Form

### Current Situation
```tsx
useEffect(() => {
  if (editingTaskId) {
    const task = tasks.find(t => t.id === editingTaskId);
    if (task) {
      setFormData({ ... });
    }
  } else {
    setFormData({ title: "", ... });
  }
}, [editingTaskId, tasks, newTaskModalOpen]);
```

### Problem
- When the modal opens for editing, there's a brief moment where `formData` is still the empty/default state
- The form flashes with empty/default values before populating with the task data
- This happens because the effect runs after render, not before
- If `tasks` hasn't loaded yet, the edit form stays empty

### Impact
UX

### Recommended Improvement
Add loading state and prevent rendering the form until data is ready:
```tsx
const [isReady, setIsReady] = useState(false);

useEffect(() => {
  if (!newTaskModalOpen) return;
  if (editingTaskId) {
    const task = tasks.find(t => t.id === editingTaskId);
    if (task) {
      setFormData({ ...task });
      setIsReady(true);
    }
  } else {
    setFormData(defaultFormData);
    setIsReady(true);
  }
}, [editingTaskId, tasks, newTaskModalOpen]);

if (!isReady) return <DialogContent>Loading...</DialogContent>;
```

### Implementation Steps
1. Add `isReady` state that starts as `false`
2. Set to `true` only after form data is populated
3. Show loading state while not ready

### Estimated Effort
Low (15 min)

### Priority
Low

### Expected Benefits
- No flicker/empty form flash
- Professional loading UX

### Confidence
High

---

## 4. AuthCard Error Display Shows "Network error" -- Unhelpful

### Current Situation
```typescript
try {
  const res = await fetch(...);
  if (res.ok) { ... }
  else {
    const data = await res.json();
    setLocalError(data.detail || "Failed to send OTP");
  }
} catch {
  setLocalError("Network error");
}
```

### Problem
- "Network error" is vague and unhelpful
- No retry guidance for the user
- The actual error (DNS failure, timeout, CORS, etc.) is hidden
- No distinction between temporary (network) and permanent (server error) failures

### Impact
UX

### Recommended Improvement
Provide actionable error messages:
```typescript
} catch (err) {
  if (err instanceof TypeError && err.message === 'Failed to fetch') {
    setLocalError("Unable to reach server. Check your connection and try again.");
  } else if (err instanceof DOMException && err.name === 'AbortError') {
    setLocalError("Request timed out. Please try again.");
  } else {
    setLocalError("Something went wrong. Please try again.");
  }
}
```

### Implementation Steps
1. Differentiate between network errors, timeouts, and server errors
2. Show actionable messages ("Check your connection", "Try again later")
3. Add retry button for recoverable errors

### Estimated Effort
Low (30 min)

### Priority
Low

### Expected Benefits
- Helpful error messages
- Faster user recovery from errors

### Confidence
High

---

## 5. MarkdownEditor minHeight Applied via Inline Style and className

### Current Situation
```tsx
<div className="bg-white/5 border border-white/10 rounded-xl p-4 overflow-auto"
  style={{ minHeight }}
>
...
<Textarea
  className={cn("min-h-[120px] ...")}
  style={{ minHeight }}
```

### Problem
- `minHeight` prop is applied as both a Tailwind class (`min-h-[120px]`) AND an inline style
- The inline style (`style={{ minHeight }}`) overrides the Tailwind class
- The default `minHeight = "120px"` is duplicated in two places
- If a different `minHeight` is passed, only one of the two sources respects it

### Impact
Maintainability

### Recommended Improvement
Use only one source for minHeight:
```tsx
const editorMinHeight = minHeight;

// Remove the conflicting className
<Textarea
  className={cn("bg-white/5 border-white/10 rounded-xl font-mono text-sm")}
  style={{ minHeight: editorMinHeight }}
```

### Implementation Steps
1. Remove `min-h-[120px]` from className
2. Use only `style={{ minHeight }}` for dynamic height
3. Remove the redundant style from the preview div (it already uses minHeight)

### Estimated Effort
Low (5 min)

### Priority
Low

### Expected Benefits
- Cleaner code
- Consistent height behavior

### Confidence
High
