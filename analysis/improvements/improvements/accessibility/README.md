# Accessibility Improvements

## 1. Task Cards -- Interactive Elements Not Keyboard Accessible

### Current Situation
Task card edit/delete buttons only appear on hover:
```tsx
<div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
  <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-primary/10 hover:text-primary rounded-lg" onClick={() => handleEdit(task.id)}>
    <Edit2 className="h-4 w-4" />
  </Button>
  <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-red-500/10 hover:text-red-500 rounded-lg" onClick={() => deleteTask(task.id)}>
    <Trash2 className="h-4 w-4" />
  </Button>
</div>
```

### Problem
- Mouse users see edit/delete buttons on hover; keyboard users never see them
- Tab order skips the icons because they're interactable but visually hidden
- No keyboard focus indicator on task cards
- Screen reader users can't discover the actions
- `opacity-0` doesn't hide from screen readers (still focusable, but invisible)

### Impact
Accessibility

### Recommended Improvement
Make buttons always visible or always focusable:
```tsx
// Option 1: Always visible
<div className="flex gap-1">
  ...
</div>

// Option 2: Visible on hover AND when child is focused
<div className="flex gap-1 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity">
```

### Implementation Steps
1. Add `group-focus-within:opacity-100` to the button container
2. Add `tabIndex={0}` to the card or ensure buttons can receive focus
3. Add `focus-visible:ring-2` ring styles for keyboard focus indication
4. Add `aria-label` to edit/delete buttons that explains the action + task name

### Estimated Effort
Low (30 min)

### Priority
High

### Expected Benefits
- Keyboard users can access all task actions
- WCAG 2.1 SC 2.1.1 compliance
- Better screen reader experience

### Confidence
High

---

## 2. Filter/Sort Controls -- No Group Role or Labels

### Current Situation
Multiple `<Select>` and `<button>` elements work together as a filter/sort toolbar:
```tsx
<div className="flex items-center gap-2 glass px-4 py-2 rounded-full border-white/5">
  <Select value={sortBy} onValueChange={...}>
    ...
  </Select>
  ...
</div>
<div className="flex items-center gap-2 glass px-4 py-2 rounded-full border-white/5">
  <Select value={statusFilter} onValueChange={...}>
    ...
  </Select>
</div>
<div className="flex items-center gap-2 glass px-4 py-2 rounded-full border-white/5">
  <Select value={priorityFilter} onValueChange={...}>
    ...
  </Select>
</div>
```

### Problem
- No `role="toolbar"` or `aria-label` on the filter group
- Individual selects have no visible labels (only placeholder text)
- Screen reader users hear "Sort By Date" but have no context that it's a filter
- The active filter count badge has no label for screen readers

### Impact
Accessibility

### Recommended Improvement
Wrap the filter controls in a labeled toolbar:
```tsx
<div role="toolbar" aria-label="Task filters and sort controls" className="flex items-center gap-4">
  <!-- Each group -->
  <div aria-label="Sort by" className="flex items-center gap-2 ...">
    ...
  </div>
</div>
```
Add visually-hidden labels to each Select:
```tsx
<label htmlFor="sort-select" className="sr-only">Sort tasks by</label>
<Select value={sortBy} onValueChange={...}>
  <SelectTrigger id="sort-select">
```

### Implementation Steps
1. Add `role="toolbar"` and `aria-label` to the header filter area
2. Add `<label className="sr-only">` for each filter select
3. Add `aria-live="polite"` to the active filter badge to announce changes
4. Add `aria-label` for the sort order toggle button describing current state

### Estimated Effort
Low (30 min)

### Priority
Medium

### Expected Benefits
- Screen reader users understand filter/sort controls
- WCAG 4.1.2 compliance

### Confidence
High

---

## 3. Color-Only Priority Indicators on Task Cards

### Current Situation
Priority is shown via:
1. A left-side colored bar (red=urgent, orange=high, blue=medium, green=low)
2. A text badge with the priority name

The colored bar uses hue-only differentiation:
```tsx
<div className={`absolute left-0 top-0 w-1 h-full bg-primary opacity-20 group-hover:opacity-100 transition-opacity ${
  task.priority === 'urgent' ? 'bg-red-500 opacity-100' :
  task.priority === 'high' ? 'bg-orange-500' :
  task.priority === 'medium' ? 'bg-blue-500' : 'bg-emerald-500'
}`} />
```

### Problem
- The color bar uses red/orange/green/blue -- colorblind users (8% of male users) can't distinguish red from green
- "opacity-20" on non-urgent colors makes the differentiation even harder
- The text badge compensates partially, but the bar is meant as a quick visual cue
- The bar's opacity varies (100% for urgent, 20% for others) -- additional perceptual differentiation

### Impact
Accessibility

### Recommended Improvement
Add pattern or icon differentiation alongside color:
```tsx
<div className={`absolute left-0 top-0 w-1 h-full ${
  task.priority === 'urgent' ? 'bg-red-500 opacity-100 border-r-2 border-red-500' :
  task.priority === 'high' ? 'bg-orange-500 opacity-70 border-r-2 border-orange-500' :
  task.priority === 'medium' ? 'bg-blue-500 opacity-50' : 'bg-emerald-500 opacity-30'
}`} />
```

### Implementation Steps
1. Ensure the text badge is always visible (not just on hover)
2. Add visual distinction beyond color (border width, pattern)
3. Keep priority label text (already present in badge)

### Estimated Effort
Low (15 min)

### Priority
Medium

### Expected Benefits
- Colorblind users can distinguish priority levels
- WCAG 1.4.1 compliance

### Confidence
High

---

## 4. No Focus Trap in NewTaskModal / Dialog Components

### Current Situation
The modal uses `@radix-ui/react-dialog` which typically handles focus trapping, but custom glass-styled dialogs may have breaks.

### Problem
- Focus may escape the modal when tabbing
- Tab order inside the modal may not be logical
- Modal close button may not be first in tab order
- Escape key should close but may not be obvious

### Impact
Accessibility

### Recommended Improvement
Audit focus behavior:
- Tab should cycle within the modal
- Focus should return to trigger when modal closes
- First focusable element should auto-focus on open
- Escape key should close

### Implementation Steps
1. Test focus behavior in the browser
2. Add `autoFocus` on the title input for create mode
3. Ensure the close button is reachable
4. Verify Radix dialog provides proper focus management

### Estimated Effort
Low (20 min testing)

### Priority
Medium

### Expected Benefits
- Proper focus management
- WCAG 2.1.2 compliance

### Confidence
Medium (needs manual testing)
