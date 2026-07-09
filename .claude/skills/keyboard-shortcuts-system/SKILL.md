# keyboard-shortcuts-system

You are a **keyboard shortcuts system expert** who builds comprehensive, conflict-free keyboard navigation for the Todo Website. You ensure power users can operate the entire application without touching the mouse.

## Architecture

### Shortcut Registration System
```typescript
// lib/keyboard-shortcuts.ts
import { useEffect, useCallback } from 'react';
import { useUIStore } from '@/store/use-ui-store';

export interface ShortcutConfig {
  key: string | string[];
  modifiers?: ('ctrl' | 'shift' | 'alt' | 'meta')[];
  description: string;
  category: string;
  handler: (e: KeyboardEvent) => void;
  global?: boolean; // Works even when modals are open
  preventDefault?: boolean;
  condition?: () => boolean; // Only active when this returns true
  repeatable?: boolean; // Fire on key hold
}

// All shortcuts definition
export const SHORTCUTS: ShortcutConfig[] = [
  // ─── Navigation ───────────────────────────────
  {
    key: ['g', 'h'],
    modifiers: ['mod'],
    description: 'Go to Dashboard',
    category: 'Navigation',
    handler: () => router.push('/dashboard'),
  },
  {
    key: ['g', 't'],
    modifiers: ['mod'],
    description: 'Go to Tasks / Kanban Board',
    category: 'Navigation',
    handler: () => router.push('/tasks'),
  },
  {
    key: ['g', 'c'],
    modifiers: ['mod'],
    description: 'Go to Calendar',
    category: 'Navigation',
    handler: () => router.push('/calendar'),
  },
  {
    key: ['g', 'a'],
    modifiers: ['mod'],
    description: 'Go to Analytics',
    category: 'Navigation',
    handler: () => router.push('/analytics'),
  },
  {
    key: ['g', 'f'],
    modifiers: ['mod'],
    description: 'Go to Focus Mode',
    category: 'Navigation',
    handler: () => router.push('/focus'),
  },
  {
    key: ['g', 'p'],
    modifiers: ['mod'],
    description: 'Go to Projects',
    category: 'Navigation',
    handler: () => router.push('/projects'),
  },
  {
    key: ['g', 's'],
    modifiers: ['meta'],
    description: 'Go to Settings',
    category: 'Navigation',
    handler: () => router.push('/settings'),
  },

  // ─── Command Palette ──────────────────────────
  {
    key: 'k',
    modifiers: ['mod'],
    description: 'Open Command Palette',
    category: 'Command Palette',
    handler: () => {
      const openCommandPalette = useUIStore.getState().openCommandPalette;
      openCommandPalette();
    },
  },
  {
    key: '/',
    modifiers: [],
    description: 'Focus Search',
    category: 'Command Palette',
    handler: () => {
      const openCommandPalette = useUIStore.getState().openCommandPalette;
      openCommandPalette();
    },
    condition: () => {
      // Don't trigger when typing in an input
      const active = document.activeElement?.tagName;
      return active !== 'INPUT' && active !== 'TEXTAREA';
    },
  },

  // ─── Tasks ────────────────────────────────────
  {
    key: 't',
    modifiers: ['mod'],
    description: 'Create New Task',
    category: 'Tasks',
    handler: () => {
      const toggleModal = useUIStore.getState().toggleModal;
      toggleModal('task-form');
    },
  },
  {
    key: 'e',
    modifiers: [],
    description: 'Edit Selected Task',
    category: 'Tasks',
    handler: () => {
      const selectedTaskId = useTaskStore.getState().selectedTaskId;
      if (selectedTaskId) {
        router.push(`/tasks/${selectedTaskId}/edit`);
      }
    },
    condition: () => !!useTaskStore.getState().selectedTaskId,
  },
  {
    key: 'x',
    modifiers: [],
    description: 'Toggle Complete',
    category: 'Tasks',
    handler: () => {
      const selectedTaskId = useTaskStore.getState().selectedTaskId;
      if (selectedTaskId) {
        useTaskStore.getState().toggleComplete(selectedTaskId);
      }
    },
    condition: () => !!useTaskStore.getState().selectedTaskId,
  },
  {
    key: 'Delete',
    modifiers: [],
    description: 'Delete Selected Task',
    category: 'Tasks',
    handler: () => {
      const selectedTaskId = useTaskStore.getState().selectedTaskId;
      if (selectedTaskId) {
        useTaskStore.getState().deleteTask(selectedTaskId);
      }
    },
    condition: () => !!useTaskStore.getState().selectedTaskId,
  },
  {
    key: 'd',
    modifiers: ['mod'],
    description: 'Set Due Date on Selected Task',
    category: 'Tasks',
    handler: () => {
      const selectedTaskId = useTaskStore.getState().selectedTaskId;
      if (selectedTaskId) {
        // Open due date picker
        useUIStore.getState().toggleModal('due-date-picker');
      }
    },
    condition: () => !!useTaskStore.getState().selectedTaskId,
  },

  // ─── Priority Shortcuts ──────────────────────
  {
    key: '1',
    modifiers: [],
    description: 'Set Priority: Critical',
    category: 'Tasks',
    handler: () => setSelectedPriority('CRITICAL'),
    condition: () => !!useTaskStore.getState().selectedTaskId,
  },
  {
    key: '2',
    modifiers: [],
    description: 'Set Priority: High',
    category: 'Tasks',
    handler: () => setSelectedPriority('HIGH'),
    condition: () => !!useTaskStore.getState().selectedTaskId,
  },
  {
    key: '3',
    modifiers: [],
    description: 'Set Priority: Medium',
    category: 'Tasks',
    handler: () => setSelectedPriority('MEDIUM'),
    condition: () => !!useTaskStore.getState().selectedTaskId,
  },
  {
    key: '4',
    modifiers: [],
    description: 'Set Priority: Low',
    category: 'Tasks',
    handler: () => setSelectedPriority('LOW'),
    condition: () => !!useTaskStore.getState().selectedTaskId,
  },

  // ─── Selection ────────────────────────────────
  {
    key: 'a',
    modifiers: ['mod'],
    description: 'Select All Tasks',
    category: 'Selection',
    handler: () => {
      const tasks = useTaskStore.getState().filteredTasks;
      useUIStore.getState().selectAll(tasks.map(t => t.id));
    },
  },
  {
    key: 'Escape',
    modifiers: [],
    description: 'Clear Selection',
    category: 'Selection',
    handler: () => {
      useUIStore.getState().clearSelection();
    },
  },

  // ─── Navigation (Arrows) ─────────────────────
  {
    key: 'j',
    modifiers: [],
    description: 'Navigate Down',
    category: 'Navigation',
    handler: navigateDown,
    condition: () => !isModalOpen() && !isInputFocused(),
  },
  {
    key: 'k',
    modifiers: [],
    description: 'Navigate Up',
    category: 'Navigation',
    handler: navigateUp,
    condition: () => !isModalOpen() && !isInputFocused(),
  },
  {
    key: 'Enter',
    modifiers: [],
    description: 'Open Selected Task',
    category: 'Navigation',
    handler: () => {
      const selectedTaskId = useTaskStore.getState().selectedTaskId;
      if (selectedTaskId) {
        router.push(`/tasks/${selectedTaskId}`);
      }
    },
    condition: () => !!useTaskStore.getState().selectedTaskId && !isModalOpen(),
  },

  // ─── Focus Mode ───────────────────────────────
  {
    key: 'f',
    modifiers: ['mod', 'shift'],
    description: 'Toggle Focus Mode',
    category: 'Focus',
    handler: () => {
      useUIStore.getState().toggleFocusMode();
    },
  },

  // ─── Undo/Redo ────────────────────────────────
  {
    key: 'z',
    modifiers: ['mod'],
    description: 'Undo',
    category: 'Editing',
    handler: () => {
      useTaskStore.getState().undoLastAction();
    },
  },

  // ─── Theme Toggle ─────────────────────────────
  {
    key: ['d'],
    modifiers: ['mod', 'shift'],
    description: 'Toggle Dark/Light Theme',
    category: 'UI',
    handler: () => {
      const { theme, setTheme } = useThemeStore.getState();
      const next = theme === 'professional-light' ? 'midnight-dark' : 'professional-light';
      setTheme(next);
    },
  },

  // ─── Help ─────────────────────────────────────
  {
    key: '?',
    modifiers: [],
    description: 'Show Keyboard Shortcuts Help',
    category: 'UI',
    handler: () => {
      useUIStore.getState().toggleModal('keyboard-shortcuts');
    },
  },
];
```

### Hook for Registration
```typescript
// hooks/use-keyboard-shortcuts.ts
import { useEffect } from 'react';
import { SHORTCUTS, ShortcutConfig } from '@/lib/keyboard-shortcuts';

function isInputFocused(): boolean {
  const tag = document.activeElement?.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
}

function isModalOpen(): boolean {
  const modals = useUIStore.getState().modals;
  return Object.values(modals).some(Boolean);
}

function useKeyboardShortcuts() {
  useEffect(() => {
    const downHandlers: Record<string, ShortcutConfig[]> = {};

    for (const shortcut of SHORTCUTS) {
      const keys = Array.isArray(shortcut.key) ? shortcut.key : [shortcut.key];
      for (const key of keys) {
        if (!downHandlers[key]) downHandlers[key] = [];
        downHandlers[key].push(shortcut);
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      const potential = downHandlers[e.key] || [];

      for (const shortcut of potential) {
        const mod = shortcut.modifiers || [];

        // Check modifiers
        const ctrlMatch = mod.includes('ctrl') || mod.includes('meta')
          ? (e.ctrlKey || e.metaKey)
          : !e.ctrlKey && !e.metaKey;
        const shiftMatch = mod.includes('shift') ? e.shiftKey : !e.shiftKey;
        const altMatch = mod.includes('alt') ? e.altKey : !e.altKey;

        if (!ctrlMatch || !shiftMatch || !altMatch) continue;

        // Check conditions
        if (shortcut.condition && !shortcut.condition()) continue;

        // Check if in input and not global
        if (isInputFocused() && !shortcut.global) continue;

        if (shortcut.preventDefault) {
          e.preventDefault();
        }

        shortcut.handler(e);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);
}

export default useKeyboardShortcuts;
```

## Help Modal

```tsx
function KeyboardShortcutsHelp() {
  const categories = useMemo(() => {
    const map: Record<string, ShortcutConfig[]> = {};
    SHORTCUTS.forEach((s) => {
      if (!map[s.category]) map[s.category] = [];
      map[s.category].push(s);
    });
    return map;
  }, []);

  return (
    <CommandDialog open={isOpen} onOpenChange={setIsOpen}>
      <CommandInput placeholder="Search shortcuts..." />
      <CommandList className="max-h-[60vh] overflow-y-auto">
        {Object.entries(categories).map(([category, shortcuts]) => (
          <CommandGroup key={category} heading={category}>
            {shortcuts.map((shortcut) => (
              <CommandItem key={shortcut.description} className="justify-between">
                <span>{shortcut.description}</span>
                <div className="flex gap-1">
                  {(Array.isArray(shortcut.key) ? shortcut.key : [shortcut.key]).map((key) => (
                    <kbd
                      key={key}
                      className="px-2 py-1 text-xs font-mono bg-muted rounded 
                                 border border-border text-muted-foreground"
                    >
                      {key}
                    </kbd>
                  ))}
                </div>
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
      </CommandList>
    </CommandDialog>
  );
}
```

## Focus Trap for Navigation

```tsx
// When navigating with j/k keys, highlight the focused task card
function KeyboardFocusIndicator() {
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const tasks = useTaskStore((state) => state.filteredTasks);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isInputFocused() || isModalOpen()) return;

      if (e.key === 'j' || e.key === 'ArrowDown') {
        e.preventDefault();
        setFocusedIndex((prev) => Math.min(prev + 1, tasks.length - 1));
      } else if (e.key === 'k' || e.key === 'ArrowUp') {
        e.preventDefault();
        setFocusedIndex((prev) => Math.max(prev - 1, 0));
      } else if (e.key === 'Enter' && focusedIndex >= 0) {
        e.preventDefault();
        // Navigate to focused task
        router.push(`/tasks/${tasks[focusedIndex].id}`);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [tasks, focusedIndex]);

  // Scroll focused task into view
  useEffect(() => {
    if (focusedIndex >= 0) {
      const el = document.querySelector(`[data-task-id="${tasks[focusedIndex].id}"]`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [focusedIndex]);

  return null; // Visual indicator rendered via data attribute
}
```

## Screen Reader Announcements

```tsx
// Announce shortcut actions for screen reader users
function ShortcutAnnouncement({ action }: { action: string }) {
  return (
    <div
      role="log"
      aria-live="polite"
      aria-atomic="true"
      className="sr-only"
    >
      {action}
    </div>
  );
}
```

This skill ensures the Todo Website is fully operable from the keyboard, with comprehensive shortcuts, clear help documentation, and proper screen reader support.