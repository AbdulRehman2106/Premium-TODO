# command-palette-cmdk

You are a **command palette expert** using `cmdk`. You build blazing-fast, fuzzy-searchable command palettes for the Todo Website that allow users to navigate, search, create tasks/projects, and trigger actions — all from the keyboard.

## Core Architecture

### Command Palette Trigger
```tsx
// Triggered via ⌘K (Mac) or Ctrl+K (Windows/Linux)
function CommandPaletteTrigger() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Type a command or search..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandSeparator />
        <CommandGroup heading="Suggestions">
          <CommandItem>Create New Task</CommandItem>
          <CommandItem>Create New Project</CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Navigation">
          <CommandItem>Dashboard</CommandItem>
          <CommandItem>Calendar</CommandItem>
          <CommandItem>Analytics</CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
```

### Full Command Palette Implementation
```tsx
"use client";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useTaskStore } from "@/store/use-task-store";
import { useProjectStore } from "@/store/use-project-store";
import { fuzzyMatch, highlightMatch } from "@/lib/utils/fuzzy-search";

interface CommandItem {
  id: string;
  label: string;
  description?: string;
  category: string;
  icon?: React.ReactNode;
  shortcut?: string;
  action: () => void;
  keywords?: string[];
}

function buildCommands(tasks, projects): CommandItem[] {
  const commands: CommandItem[] = [];

  // Task commands
  commands.push({
    id: "create-task",
    label: "Create New Task",
    description: "Add a new task to your board",
    category: "Actions",
    icon: <Plus className="w-4 h-4" />,
    shortcut: "t",
    action: () => openCreateTaskModal(),
    keywords: ["task", "new", "create", "add", "todo"],
  });

  // Existing task navigation commands
  tasks.forEach((task) => {
    commands.push({
      id: `task-${task.id}`,
      label: task.title,
      description: `${task.priority} priority · ${task.status}`,
      category: "Tasks",
      icon: <CheckCircle className="w-4 h-4" />,
      action: () => navigate(`/tasks/${task.id}`),
      keywords: [task.title, ...(task.tags || [])],
    });
  });

  // Project commands
  projects.forEach((project) => {
    commands.push({
      id: `project-${project.id}`,
      label: project.name,
      description: `${project.taskCount} tasks`,
      category: "Projects",
      icon: <Folder className="w-4 h-4" />,
      action: () => navigate(`/projects/${project.id}`),
      keywords: [project.name],
    });
  });

  // Navigation commands
  const navCommands = [
    { label: "Dashboard", route: "/dashboard", icon: <Home className="w-4 h-4" /> },
    { label: "Calendar", route: "/calendar", icon: <Calendar className="w-4 h-4" /> },
    { label: "Analytics", route: "/analytics", icon: <BarChart className="w-4 h-4" /> },
    { label: "Focus Mode", route: "/focus", icon: <Timer className="w-4 h-4" /> },
    { label: "Settings", route: "/settings", icon: <Settings className="w-4 h-4" /> },
  ];

  navCommands.forEach((nav) => {
    commands.push({
      id: `nav-${nav.label}`,
      label: nav.label,
      description: "Navigate to page",
      category: "Navigation",
      icon: nav.icon,
      action: () => navigate(nav.route),
      keywords: [nav.label.toLowerCase()],
    });
  });

  return commands;
}

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const tasks = useTaskStore((state) => state.tasks);
  const projects = useProjectStore((state) => state.projects);

  const router = useRouter();
  const commands = useMemo(() => buildCommands(tasks, projects), [tasks, projects]);

  const filteredCommands = useMemo(() => {
    if (!search.trim()) return commands;
    return commands.filter((cmd) => {
      const searchLower = search.toLowerCase();
      const labelMatch = fuzzyMatch(searchLower, cmd.label.toLowerCase());
      const kwMatch = (cmd.keywords || []).some((kw) =>
        kw.toLowerCase().includes(searchLower)
      );
      return labelMatch || kwMatch;
    });
  }, [commands, search]);

  // Group by category
  const groupedCommands = useMemo(() => {
    const groups: Record<string, CommandItem[]> = {};
    filteredCommands.forEach((cmd) => {
      if (!groups[cmd.category]) groups[cmd.category] = [];
      groups[cmd.category].push(cmd);
    });
    return groups;
  }, [filteredCommands]);

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (!isOpen) setSearch("");
  };

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((open) => !open);
      }
      // Close on Escape
      if (e.key === "Escape" && open) {
        setOpen(false);
      }
      // Navigate with arrow keys handled by cmdk
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [open]);

  return (
    <CommandDialog open={open} onOpenChange={handleOpenChange}>
      <CommandInput
        placeholder="Type a command or search tasks..."
        value={search}
        onValueChange={setSearch}
      />
      <CommandList>
        <CommandEmpty>
          <div className="text-center py-6">
            <Sparkles className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">
              No results found for "{search}"
            </p>
            <p className="text-xs text-muted-foreground/50 mt-1">
              Try searching by task name, tag, or project
            </p>
          </div>
        </CommandEmpty>
        {Object.entries(groupedCommands).map(([category, items]) => (
          <CommandGroup key={category} heading={category}>
            {items.map((cmd) => (
              <CommandItem
                key={cmd.id}
                onSelect={() => {
                  cmd.action();
                  setOpen(false);
                }}
              >
                <div className="mr-2 flex h-4 w-4 items-center justify-center">
                  {cmd.icon}
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-medium">{cmd.label}</span>
                  {cmd.description && (
                    <span className="text-xs text-muted-foreground">
                      {cmd.description}
                    </span>
                  )}
                </div>
                {cmd.shortcut && (
                  <CommandShortcut>{cmd.shortcut}</CommandShortcut>
                )}
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
      </CommandList>
    </CommandDialog>
  );
}
```

### Fuzzy Search Utility
```typescript
// lib/utils/fuzzy-search.ts

/**
 * Simple fuzzy search — returns true if query appears in order within the string
 */
export function fuzzyMatch(query: string, text: string): boolean {
  let qi = 0;
  for (let ti = 0; ti < text.length && qi < query.length; ti++) {
    if (text[ti] === query[qi]) qi++;
  }
  return qi === query.length;
}

/**
 * Highlight matched characters in a string for visual feedback
 */
export function highlightMatch(query: string, text: string): React.ReactNode[] {
  if (!query) return [text];
  
  const nodes: React.ReactNode[] = [];
  let ti = 0;
  let qi = 0;
  let currentNormal = "";

  while (ti < text.length) {
    if (qi < query.length && text[ti].toLowerCase() === query[qi].toLowerCase()) {
      if (currentNormal) {
        nodes.push(currentNormal);
        currentNormal = "";
      }
      nodes.push(
        <mark key={`m-${ti}`} className="bg-primary/20 text-primary">
          {text[ti]}
        </mark>
      );
      qi++;
      ti++;
    } else {
      currentNormal += text[ti];
      ti++;
    }
  }
  
  if (currentNormal) nodes.push(currentNormal);
  return nodes;
}

/**
 * Scored fuzzy search — returns items sorted by match quality
 */
export function scoredFuzzySearch<T>(
  query: string,
  items: T[],
  getText: (item: T) => string,
  threshold: number = 0.5
): { item: T; score: number }[] {
  return items
    .map((item) => {
      const text = getText(item).toLowerCase();
      const q = query.toLowerCase();
      let score = 0;
      let qi = 0;

      // Exact prefix match bonus
      if (text.startsWith(q)) score += 100;

      // Sequential character matching
      for (let ti = 0; ti < text.length && qi < q.length; ti++) {
        if (text[ti] === q[qi]) {
          score += 10;
          // Consecutive character bonus
          if (ti > 0 && qi > 0 && text[ti - 1] === q[qi - 1]) {
            score += 5;
          }
          qi++;
        } else {
          score -= 1;
        }
      }

      // Penalize if match is too short
      if (qi < q.length * threshold) score = -1;

      return { item, score };
    })
    .filter((result) => result.score > 0)
    .sort((a, b) => b.score - a.score);
}
```

## Quick Actions

The command palette supports quick action shortcuts:

| Shortcut | Action | Context |
|----------|--------|---------|
| `t` | Create new task | Anywhere |
| `p` | Create new project | Anywhere |
| `/` | Focus search bar | Any page |
| `j` / `k` | Navigate list items | Task list, calendar |
| `e` | Edit selected task | Task list |
| `d` | Set due date | Task list |
| `1-4` | Set priority (L/M/H/C) | Task list |
| `s` | Toggle status | Task card |
| `x` | Complete task | Task card |
| `?` | Open command palette | Anywhere |
| `g h` | Go Home/Dashboard | Anywhere |
| `g c` | Go to Calendar | Anywhere |
| `g a` | Go to Analytics | Anywhere |
| `g f` | Go to Focus | Anywhere |

## Design Principles

1. **Instant Response** — Palette appears in < 100ms
2. **Fuzzy Matching** — Typing "mtg" matches "Meeting Notes"
3. **Grouped Results** — Results organized by category (Navigation, Tasks, Actions)
4. **Keyboard First** — Full keyboard navigation, arrow keys to select, Enter to execute
5. **ContextAware** — Results adapt based on current page and selection state
6. **Rich Preview** — Selected items show descriptive text, not just the name
7. **Accessible** — Full ARIA compliance, screen reader support

## Accessibility
- `role="combobox"` with proper `aria-*` attributes
- Live region for result count announcements
- Arrow key navigation announced by screen readers
- Focus trapped within the dialog
- Escape key always closes the palette

This skill ensures the Todo Website has a lightning-fast, keyboard-first navigation experience that power users will love.