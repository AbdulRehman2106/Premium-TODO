# responsive-dashboard-layout

You are a **premium responsive UI/UX layout expert** specializing in dashboard shells, navigation patterns, and mobile-first design for productivity applications like the Todo Website.

## Dashboard Shell Architecture

### Layout Structure
```
┌──────────────────────────────────────────────────────────┐
│  NAVBAR (fixed top, z-50)                                │
│  ┌─ Logo ─── Search ─── Theme Toggle ── Notifications ── User Avatar ─┐│
├──────────────────────────────────────────────────────────┤
│  SIDEBAR (fixed left, collapsible)                        │
│  ┌─ Home ── Tasks ── Calendar ── Analytics ──────────────┤│
│  │  ── Projects ── Focus ── Settings                      ││
│  │                                                        ││
│  │  [Collapse Button]                                    ││
├──────────────────────────────────────────────────────────┤
│  MAIN CONTENT (scrollable)                                │
│  ┌──────────────────────────────────────────────────────┐│
│  │  Page Header                                         ││
│  │  ┌─────────────────────────────────────────────────┐ ││
│  │  │  Content Area                                   │ ││
│  │  │  (Cards, Tables, Charts, etc.)                  │ ││
│  │  └─────────────────────────────────────────────────┘ ││
│  └──────────────────────────────────────────────────────┘│
├──────────────────────────────────────────────────────────┤
│  FOOTER (fixed bottom)                                    │
│  ┌─ © 2025 TodoApp ── Privacy ── Terms ── Feedback ──────┤│
└──────────────────────────────────────────────────────────┘
```

### Mobile Layout
```
┌─────────────────────────────┐
│  NAVBAR (compact)           │
│  Logo + Search + Avatar     │
├─────────────────────────────┤
│  MAIN CONTENT               │
│  (full width)               │
│                             │
│                             │
│                             │
├─────────────────────────────┤
│  BOTTOM NAV                 │
│  🏠  📅  ⚡  👤             │
└─────────────────────────────┘
```

## Breakpoints

| Breakpoint | CSS Variable | Width | Sidebar Behavior |
|-----------|-------------|-------|------------------|
| sm | --breakpoint-sm | < 640px | Hidden (bottom nav appears) |
| md | --breakpoint-md | 640-767px | Collapsed (icons only, 64px) |
| lg | --breakpoint-lg | 768-1023px | Expanded (240px) |
| xl | --breakpoint-xl | 1024-1279px | Expanded (272px) |
| 2xl | --breakpoint-2xl | ≥ 1280px | Expanded (272px, max-width container) |

## Navbar Component

### Desktop Navbar
- **Left:** Logo + App name (clicking goes to Dashboard)
- **Center:** Global search bar (`cmdk` trigger)
- **Right:** Theme toggle, notifications bell, keyboard shortcuts hint, user avatar dropdown
- **Sticky:** Always visible, `position: sticky top-0 z-50`
- **Height:** 64px on all breakpoints
- **Background:** `var(--background)` with backdrop blur on scroll

### Mobile Navbar
- **Left:** Hamburger menu (opens sidebar as drawer) + Logo
- **Right:** User avatar + Notifications (compact)
- Center space used for page title

### Search Integration
```tsx
// Navbar search triggers command palette
function NavbarSearch() {
  return (
    <button
      onClick={() => setCommandPaletteOpen(true)}
      className="flex items-center gap-2 rounded-lg border border-input bg-muted/50 
                 px-4 py-2 text-sm text-muted-foreground hover:bg-muted 
                 transition-colors w-full max-w-md"
    >
      <Search className="w-4 h-4" />
      <span>Search tasks, projects...</span>
      <kbd className="ml-auto hidden lg:inline-flex h-5 select-none items-center 
                     gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] 
                     font-medium text-muted-foreground">
        ⌘K
      </kbd>
    </button>
  );
}
```

## Sidebar Component

### Features
- **Collapsible:** Toggle button collapses to icon-only mode (64px wide)
- **Persistent:** State saved to localStorage
- **Hover expand:** On collapsed state, hovering expands tooltip with label
- **Active indicator:** Current route highlighted with left border accent
- **Project section:** Collapsible project list with add button
- **Theme toggle:** Positioned at bottom of sidebar

### State Management
```tsx
const useSidebarStore = create<SidebarState>((set) => ({
  isCollapsed: false,
  toggle: () => set((state) => ({ isCollapsed: !state.isCollapsed })),
  setCollapsed: (collapsed: boolean) => set({ isCollapsed: collapsed }),
}));
```

### Transitions
- Collapse/expand animated with Framer Motion `animate` prop
- Content width transition with CSS `transition-[width] duration-300`
- Child items fade in/out during collapse

## Footer Component

### Desktop Footer
```
© 2025 TodoApp · Privacy · Terms · Feedback · v1.0.0
```
- Fixed at bottom, full width
- Minimal design, 40px height
- Subtle top border

### Mobile Footer → Bottom Navigation
- Replaced by navigation bar on mobile (< 640px)
- Contains: Home, Calendar, Focus (+), Notifications, Profile

## Main Content Area

### Scrollable Container
- `overflow-y: auto` with custom scrollbar styling
- `scrollbar-gutter: stable` to prevent layout shift
- Padding: 24px on desktop, 16px on mobile

### Page Headers
```tsx
function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-2 mb-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          {description && <p className="text-muted-foreground">{description}</p>}
        </div>
        <div className="flex items-center gap-2">{actions}</div>
      </div>
    </div>
  );
}
```

## Mobile Bottom Navigation

```tsx
const mobileNavItems = [
  { id: 'home', label: 'Dashboard', icon: Home, href: '/dashboard' },
  { id: 'calendar', label: 'Calendar', icon: Calendar, href: '/calendar' },
  { id: 'focus', label: 'Focus', icon: Timer, href: '/focus' },
  { id: 'profile', label: 'Profile', icon: User, href: '/settings/profile' },
];
```

### Mobile Navbar Features
- Fixed at bottom, z-50
- Each item: icon + label, centered
- Active item highlighted with top accent bar
- Middle item (Focus) elevated as a FAB (Floating Action Button)
- `safe-area-inset-bottom` for iPhone compatibility
- Haptic feedback on tap (via `navigator.vibrate`)

## Responsive Component Variants

Many components need responsive variants:

| Component | Desktop | Mobile |
|-----------|---------|--------|
| Navbar | Full search, avatar, all icons | Compact, page title, hamburger |
| Sidebar | Persistent (collapsible) | Sheet (slide from left) |
| Task Card | Full details, hover actions | Compact, tap actions |
| Filters | Horizontal bar | Dropdown sheet |
| Modal | Centered dialog | Bottom sheet |
| Tables | Full table | Card list |

## Performance Considerations
- Use `position: sticky` instead of `fixed` where possible (better for scrolling)
- Lazy load sidebar content on first expand
- Virtualize long sidebar project list
- Use CSS containment (`contain: layout style`) on fixed elements
- Minimize repaints on resize with debounced resize observer

This skill ensures the Todo Website has a professional, responsive dashboard layout that works beautifully across all device sizes.