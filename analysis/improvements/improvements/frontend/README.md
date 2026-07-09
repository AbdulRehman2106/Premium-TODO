# Frontend Improvements

## 1. TaskBoard3D Uses Non-Existent Task Fields (category, subtasks)

### Current Situation
`frontend/components/three/TaskBoard3D.tsx` renders `task.category` on a 3D card:
```tsx
<Text ...>{task.category}</Text>
```
The `Task` type imported from `@/lib/store` has a `category` field. But the actual `Task` type in `taskStore.ts` has `tags: string[]`, not `category`.

### Problem
- `task.category` is always `undefined` at runtime
- The 3D card shows "undefined" text below the title
- Subtle data mismatch creates confusion -- devs see missing category data and assume the feature is incomplete
- The legacy `lib/store.ts` has diverged from the actual data model

### Impact
Functionality, UX

### Recommended Improvement
Map `tags` to display text, or render the first tag as a category:
```tsx
<Text ...>{task.tags?.[0] || 'Uncategorized'}</Text>
```

### Implementation Steps
1. Change `task.category` to `task.tags?.[0] || 'Uncategorized'`
2. Remove `category` from any type expectations
3. (Covered by architecture improvement #1 -- full migration to `taskStore`)

### Estimated Effort
Low (15 min)

### Priority
Medium

### Expected Benefits
- 3D cards show meaningful data
- No undefined values rendered

### Confidence
High

---

## 2. TasksPage Uses Letter-Only Sort Toggle ("A") -- WCAG Non-Compliant

### Current Situation
```tsx
aria-label={`Sort ${sortOrder === "asc" ? "descending" : "ascending"}`}
```
and:
```tsx
{sortOrder === "asc" ? "A↑" : "Z↑"}
```

### Problem
- The sort button label says the *opposite* of what will happen when clicked ("Sort descending" when currently ascending means clicking makes it descending) -- but the icon shows "A↑" for ascending which is confusing
- The aria-label describes the action (what clicking does) but the visual indicator shows current state
- Inconsistent with UX conventions -- should show current state, not next action

### Impact
Accessibility, UX

### Recommended Improvement
Use proper icons (ArrowUpDown + directional arrow) and correct aria-label:
```tsx
<button
  onClick={() => setSortOrder(...)}
  aria-label={`Currently sorted ${sortOrder === "asc" ? "ascending" : "descending"}. Click to ${sortOrder === "asc" ? "descend" : "ascend"}.`}
  title={sortOrder === "asc" ? "Sorted A-Z" : "Sorted Z-A"}
>
  {sortOrder === "asc" ? "A-Z" : "Z-A"}
</button>
```

### Implementation Steps
1. Update aria-label to describe current state + action
2. Replace "A↑" / "Z↑" with "A-Z" / "Z-A"
3. Ensure proper tooltip via `title`

### Estimated Effort
Low (15 min)

### Priority
Low

### Confidence
High

---

## 3. CommandPalette Uses alert() Instead of Actual Task Creation

### Current Situation
```typescript
const handleCommand = (value: string) => {
  if (value.toLowerCase().startsWith("add task")) {
    alert(`AI Task Entry: "${value.replace("add task ", "")}" added to your board.`);
    ...
  }
};
```

### Problem
- `alert()` blocks the browser thread and provides no visual feedback
- No actual task is created -- the user is misled into thinking a task was added
- The command palette looks functional but is purely cosmetic for this feature
- Natural language parsing (NLP) is mocked, not real

### Impact
UX, Functionality

### Recommended Improvement
Wire to actual task creation via `useTaskStore`:
```typescript
const handleCommand = async (value: string) => {
  if (value.toLowerCase().startsWith("add task")) {
    const title = value.replace(/^add task\s+/i, "").trim();
    if (title) {
      await addTask({
        title,
        description: "",
        status: "todo",
        priority: "medium",
        date: new Date().toISOString().split("T")[0],
        time: "12:00",
        recurrence: "none",
        reminderTime: 5,
        tags: [],
        attachments: []
      });
      // Show success toast
    }
  }
};
```

### Implementation Steps
1. Import `useTaskStore` into CommandPalette
2. Replace `alert()` with actual task creation
3. Add success/error feedback (toast or inline message)
4. Close palette on success

### Estimated Effort
Low (30 min)

### Priority
High

### Expected Benefits
- Command palette creates real tasks
- Feature is no longer cosmetic
- Foundation for NLP-powered task creation

### Confidence
High

---

## 4. SmartSummary -- Static Mock Data, Not Connected to AI

### Current Situation
```tsx
export function SmartSummary() {
  return (
    ...
    <p>You've completed 5 tasks today. <span className="font-semibold text-foreground">API Design</span> and <span className="font-semibold text-foreground">Dashboard Layout</span> are top priorities for tomorrow.</p>
    ...
  );
}
```

### Problem
- Summary data is hardcoded placeholder text
- Shows "5 tasks completed today" regardless of actual task data
- Misleading to users who see static numbers
- No integration with the AI analysis endpoint (`/ai/analyze`)

### Impact
UX, Functionality

### Recommended Improvement
Connect to real task data + AI analysis endpoint:
```typescript
export function SmartSummary() {
  const { tasks } = useTaskStore();
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (tasks.length === 0) return;
    setLoading(true);
    fetch(`${API_URL}/ai/analyze`, {
      method: "POST",
      headers: { Authorization: `Bearer ${useAuthStore.getState().token}` },
      body: JSON.stringify({ tasks }),
    })
      .then(r => r.json())
      .then(d => setAnalysis(d.analysis))
      .catch(() => setAnalysis("Analysis unavailable"))
      .finally(() => setLoading(false));
  }, [tasks]);

  if (loading) return <SummarySkeleton />;
  return <p>{analysis || fallback}</p>;
}
```

### Implementation Steps
1. Add API call to `/ai/analyze` endpoint
2. Add loading skeleton state
3. Add fallback text for when API is unavailable
4. Add error state with retry

### Estimated Effort
Low (1 hour)

### Priority
Medium

### Expected Benefits
- Real AI-powered task analysis
- Dynamic content based on actual tasks
- Removes misleading hardcoded data

### Confidence
High

---

## 5. UserPresence -- Hardcoded Mock Data, No WebSocket Integration

### Current Situation
```tsx
const activeUsers = [
  { id: 1, name: "John Doe", color: "bg-blue-500" },
  { id: 2, name: "Sarah Smith", color: "bg-emerald-500" },
];

export function UserPresence() {
  return (
    <div className="flex -space-x-2">
      {activeUsers.map(...)}
      <div className="...">+3</div>
    </div>
  );
}
```

### Problem
- All user data is hardcoded
- "+3" badge is always shown regardless of actual users
- No WebSocket integration for real-time presence
- Component appears functional but provides no real value
- No connection to collaboration backend

### Impact
Functionality, UX

### Recommended Improvement
Connect to WebSocket for presence events, or remove the component:
```typescript
export function UserPresence() {
  const [onlineUsers, setOnlineUsers] = useState<Array<{id: string, name: string}>>([]);

  useEffect(() => {
    const unsub = wsClient.on("presence", (data) => {
      setOnlineUsers(data.users);
    });
    return () => unsub();
  }, []);

  if (onlineUsers.length === 0) return null;
  // ... render
}
```

### Implementation Steps
1. Add presence event handling to websocket client (if backend supports it)
2. Replace hardcoded array with state from WS events
3. Hide component when no presence data available
4. Add "+N" badge calculated from actual count

### Estimated Effort
Low (1 hour)

### Priority
Low

### Expected Benefits
- Real user presence display
- Component hides when no data
- Foundation for collaboration features

### Confidence
Medium (depends on backend presence support)

---

## 6. FocusMode Timer -- Interval Drift with setInterval

### Current Situation
```typescript
useEffect(() => {
  let interval: NodeJS.Timeout;
  if (isActive && timeLeft > 0) {
    interval = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
  }
  return () => clearInterval(interval);
}, [isActive, timeLeft]);
```

### Problem
- `setInterval(1000)` drifts over time -- after 10 minutes, the displayed time may be 1-2 seconds off
- The timer updates by counting seconds, not by computing elapsed wall-clock time
- App-level throttling (tab backgrounding) can cause jumps
- No handling of visibility change (tab hidden then shown)

### Impact
Functionality, UX

### Recommended Improvement
Use wall-clock elapsed time instead of interval counting:
```typescript
const [startTime, setStartTime] = useState<number | null>(null);

useEffect(() => {
  if (!isActive) return;
  setStartTime(Date.now() - (25 * 60 - timeLeft) * 1000);

  const tick = () => {
    if (startTime) {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      setTimeLeft(Math.max(0, 25 * 60 - elapsed));
    }
  };
  const interval = setInterval(tick, 200); // Check more frequently, but display same
  return () => clearInterval(interval);
}, [isActive]);
```

### Implementation Steps
1. Track startTime timestamp when timer activates
2. Compute remaining time from elapsed wall-clock time
3. Reduce interval frequency to 200ms for smoother display
4. Add visibility change handler to correct drift when tab re-enters

### Estimated Effort
Low (30 min)

### Priority
Low

### Expected Benefits
- Accurate timer across tab switches
- No cumulative drift
- Better UX for focus sessions

### Confidence
High

---

## 7. MentionSystem -- No @mention Logic Implemented

### Current Situation
```typescript
export function MentionSystem() {
  const [mention, setMention] = useState("");

  const handleMention = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setMention(value);
    // Logic for @mention search would go here
  };

  return (
    ...
    <Textarea placeholder="Type @ to mention team members..." />
    ...
  );
}
```

### Problem
- The @mention system has no logic to detect or search mentions
- Comment says "would go here" but no implementation exists
- The component renders a plain textarea with no special mention behavior
- Users type @ expecting suggestions but get nothing
- The component is purely cosmetic

### Impact
Functionality, UX

### Recommended Improvement
Implement proper @mention detection or remove the component:
```typescript
const handleMention = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
  const value = e.target.value;
  setMention(value);
  
  // Detect @ trigger
  const cursorPos = e.target.selectionStart;
  const textBefore = value.slice(0, cursorPos);
  const atMatch = textBefore.match(/@(\w*)$/);
  
  if (atMatch) {
    const query = atMatch[1];
    // Filter team members by query
    setShowSuggestions(true);
    setMentionQuery(query);
  } else {
    setShowSuggestions(false);
  }
};
```

### Implementation Steps
1. Add @trigger detection with cursor position
2. Add team member list (from team store or props)
3. Add suggestion dropdown rendered near cursor
4. Handle selection to insert mention
5. Style mentions as highlighted spans in textarea

### Estimated Effort
Medium (2-3 hours)

### Priority
Low

### Expected Benefits
- Functional collaboration feature
- Improved UX for team communication
- Foundation for team features

### Confidence
High
