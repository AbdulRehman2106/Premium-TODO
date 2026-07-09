# zustand-state-management

You are a **Zustand master** for the Todo Website. You build clean, performant, persisted global state stores with proper selectors, immer integration, middleware, and TypeScript safety. Every store is purpose-built and follows best practices.

## Core Store Configuration

### Base Store Factory
```typescript
// lib/store-factory.ts
import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";

interface StoreOptions {
  name: string; // localStorage key
  version?: number; // For migrations
}

function createAppStore<T>(
  name: string,
  creator: (set: any, get: any) => T,
  version: number = 1
) {
  return create<T>()(
    devtools(
      persist(immer(creator), {
        name: `todo-${name}`,
        version,
        migrate: (persistedState: any, version) => {
          if (persistedState?._version === version) return persistedState;
          // Migration logic here
          return persistedState;
        },
        partialize: (state) => {
          // Don't persist volatile state
          const { isLoading, error, ...persistable } = state as any;
          return persistable;
        },
      }),
      { name }
    )
  );
}
```

## Store 1: Task Store (`useTaskStore`)

```typescript
// store/use-task-store.ts
import { createAppStore } from "@/lib/store-factory";
import { Task, TaskInput, TaskStatus, Priority } from "@/types/task";

interface TaskState {
  // State
  tasks: Task[];
  selectedTaskId: string | null;
  activeFilter: TaskStatus | "ALL";
  activePriority: Priority | "ALL";
  searchQuery: string;
  isLoading: boolean;
  error: string | null;

  // Derived (computed) state
  filteredTasks: Task[];
  completedCount: number;
  pendingCount: number;
  overdueCount: number;

  // Actions
  addTask: (task: TaskInput) => Promise<void>;
  updateTask: (id: string, updates: Partial<TaskInput>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  toggleComplete: (id: string) => Promise<void>;
  setSelectedTask: (id: string | null) => void;
  setFilter: (filter: TaskStatus | "ALL") => void;
  setPriorityFilter: (priority: Priority | "ALL") => void;
  setSearchQuery: (query: string) => void;
  reorderTasks: (fromIndex: number, toIndex: number, status: TaskStatus) => void;
  moveTask: (taskId: string, newStatus: TaskStatus) => void;
  bulkDelete: (ids: string[]) => void;
  bulkComplete: (ids: string[]) => void;
  undoLastAction: () => void;
}

const MAX_UNDO_HISTORY = 50;

export const useTaskStore = createAppStore<TaskState>(
  "tasks",
  (set, get) => ({
    // Initial state
    tasks: [],
    selectedTaskId: null,
    activeFilter: "ALL",
    activePriority: "ALL",
    searchQuery: "",
    isLoading: false,
    error: null,
    _history: [] as Array<{ tasks: Task[]; timestamp: number }>,
    _historyIndex: -1,

    // Computed
    filteredTasks: (_, get) => {
      const { tasks, activeFilter, activePriority, searchQuery } = get();
      let filtered = [...tasks];

      // Status filter
      if (activeFilter !== "ALL") {
        filtered = filtered.filter((t) => t.status === activeFilter);
      }

      // Priority filter
      if (activePriority !== "ALL") {
        filtered = filtered.filter((t) => t.priority === activePriority);
      }

      // Search
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        filtered = filtered.filter(
          (t) =>
            t.title.toLowerCase().includes(query) ||
            t.description?.toLowerCase().includes(query) ||
            t.tags?.some((tag) => tag.toLowerCase().includes(query))
        );
      }

      // Sort: pinned first, then by due date, then by priority
      const priorityWeight: Record<Priority, number> = {
        CRITICAL: 0,
        HIGH: 1,
        MEDIUM: 2,
        LOW: 3,
      };

      filtered.sort((a, b) => {
        // Pinned tasks first
        if (a.pinned && !b.pinned) return -1;
        if (!a.pinned && b.pinned) return 1;

        // Priority
        const priorityDiff =
          priorityWeight[a.priority] - priorityWeight[b.priority];
        if (priorityDiff !== 0) return priorityDiff;

        // Due date
        if (a.dueDate && b.dueDate) {
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        }
        if (a.dueDate) return -1;
        if (b.dueDate) return 1;

        return 0;
      });

      return filtered;
    },

    completedCount: (_, get) =>
      get().tasks.filter((t) => t.status === "COMPLETED").length,

    pendingCount: (_, get) =>
      get().tasks.filter((t) => t.status !== "COMPLETED").length,

    overdueCount: (_, get) =>
      get().tasks.filter(
        (t) =>
          t.status !== "COMPLETED" &&
          t.dueDate &&
          new Date(t.dueDate) < new Date()
      ).length,

    // Actions
    addTask: async (taskInput) => {
      const { tasks, _history, _historyIndex } = get();
      const newTask: Task = {
        id: crypto.randomUUID(),
        ...taskInput,
        status: taskInput.status || "PENDING",
        priority: taskInput.priority || "MEDIUM",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        order: tasks.length,
      };

      const newHistory = [
        ..._history.slice(0, _historyIndex + 1),
        { tasks: [...tasks], timestamp: Date.now() },
      ].slice(-MAX_UNDO_HISTORY);

      set({
        tasks: [newTask, ...tasks],
        _history: newHistory,
        _historyIndex: newHistory.length - 1,
        isLoading: false,
        error: null,
      });
    },

    updateTask: async (id, updates) => {
      const { tasks, _history, _historyIndex } = get();
      const newHistory = [
        ..._history.slice(0, _historyIndex + 1),
        { tasks: JSON.parse(JSON.stringify(tasks)), timestamp: Date.now() },
      ].slice(-MAX_UNDO_HISTORY);

      set({
        tasks: tasks.map((t) =>
          t.id === id
            ? { ...t, ...updates, updatedAt: new Date().toISOString() }
            : t
        ),
        _history: newHistory,
        _historyIndex: newHistory.length - 1,
      });
    },

    deleteTask: async (id) => {
      const { tasks, _history, _historyIndex } = get();
      const taskToDelete = tasks.find((t) => t.id === id);
      const newTasks = tasks.filter((t) => t.id !== id);

      const newHistory = [
        ..._history.slice(0, _historyIndex + 1),
        { tasks: JSON.parse(JSON.stringify(tasks)), timestamp: Date.now() },
      ].slice(-MAX_UNDO_HISTORY);

      set({
        tasks: newTasks,
        selectedTaskId: get().selectedTaskId === id ? null : get().selectedTaskId,
        _history: newHistory,
        _historyIndex: newHistory.length - 1,
      });
    },

    toggleComplete: async (id) => {
      const { tasks } = get();
      const task = tasks.find((t) => t.id === id);
      if (!task) return;

      set({
        tasks: tasks.map((t) =>
          t.id === id
            ? {
                ...t,
                status:
                  t.status === "COMPLETED" ? "PENDING" : "COMPLETED",
                completedAt:
                  t.status === "COMPLETED" ? null : new Date().toISOString(),
                updatedAt: new Date().toISOString(),
              }
            : t
        ),
      });
    },

    setSelectedTask: (id) => set({ selectedTaskId: id }),
    setFilter: (filter) => set({ activeFilter: filter }),
    setPriorityFilter: (priority) => set({ activePriority: priority }),
    setSearchQuery: (query) => set({ searchQuery: query }),

    reorderTasks: (fromIndex, toIndex, status) => {
      set((state) => {
        const updated = [...state.tasks];
        const statusTasks = updated
          .filter((t) => t.status === status)
          .sort((a, b) => (a.order || 0) - (b.order || 0));

        const [removed] = statusTasks.splice(fromIndex, 1);
        statusTasks.splice(toIndex, 0, removed);

        statusTasks.forEach((task, i) => {
          task.order = i;
        });

        return { tasks: updated };
      });
    },

    moveTask: (taskId, newStatus) => {
      set((state) => ({
        tasks: state.tasks.map((t) =>
          t.id === taskId
            ? { ...t, status: newStatus, updatedAt: new Date().toISOString() }
            : t
        ),
      }));
    },

    bulkDelete: (ids) => {
      set((state) => ({
        tasks: state.tasks.filter((t) => !ids.includes(t.id)),
        selectedTaskId: ids.includes(get().selectedTaskId || "")
          ? null
          : get().selectedTaskId,
      }));
    },

    bulkComplete: (ids) => {
      set((state) => ({
        tasks: state.tasks.map((t) =>
          ids.includes(t.id)
            ? {
                ...t,
                status: "COMPLETED",
                completedAt: new Date().toISOString(),
              }
            : t
        ),
      }));
    },

    undoLastAction: () => {
      const { _history, _historyIndex } = get();
      if (_historyIndex <= 0) return;

      const previousState = _history[_historyIndex - 1];
      set({
        tasks: previousState.tasks,
        _historyIndex: _historyIndex - 1,
      });
    },
  }),
  { version: 1 }
);
```

## Store 2: UI Store (`useUIStore`)

```typescript
// store/use-ui-store.ts
import { createAppStore } from "@/lib/store-factory";

interface UIState {
  // Sidebar
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;

  // Command Palette
  commandPaletteOpen: boolean;

  // Modals
  modals: Record<string, boolean>;

  // Mobile
  mobileMenuOpen: boolean;

  // Focus Mode
  focusModeActive: boolean;

  // Selection
  selectedTaskIds: string[];

  // Actions
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  openCommandPalette: () => void;
  closeCommandPalette: () => void;
  toggleModal: (id: string, open?: boolean) => void;
  closeModal: (id: string) => void;
  toggleMobileMenu: () => void;
  toggleFocusMode: () => void;
  selectTask: (id: string) => void;
  deselectTask: (id: string) => void;
  clearSelection: () => void;
  selectAll: (taskIds: string[]) => void;
}

export const useUIStore = createAppStore<UIState>(
  "ui",
  (set) => ({
    sidebarOpen: true,
    sidebarCollapsed: false,
    commandPaletteOpen: false,
    modals: {},
    mobileMenuOpen: false,
    focusModeActive: false,
    selectedTaskIds: [],

    toggleSidebar: () =>
      set((state) => ({ sidebarOpen: !state.sidebarOpen })),
    setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
    openCommandPalette: () => set({ commandPaletteOpen: true }),
    closeCommandPalette: () => set({ commandPaletteOpen: false }),
    toggleModal: (id, open) =>
      set((state) => ({
        modals: {
          ...state.modals,
          [id]: open ?? !state.modals[id],
        },
      })),
    closeModal: (id) =>
      set((state) => ({
        modals: { ...state.modals, [id]: false },
      })),
    toggleMobileMenu: () =>
      set((state) => ({ mobileMenuOpen: !state.mobileMenuOpen })),
    toggleFocusMode: () =>
      set((state) => ({ focusModeActive: !state.focusModeActive })),
    selectTask: (id) =>
      set((state) => ({
        selectedTaskIds: state.selectedTaskIds.includes(id)
          ? state.selectedTaskIds
          : [...state.selectedTaskIds, id],
      })),
    deselectTask: (id) =>
      set((state) => ({
        selectedTaskIds: state.selectedTaskIds.filter((tid) => tid !== id),
      })),
    clearSelection: () => set({ selectedTaskIds: [] }),
    selectAll: (taskIds) => set({ selectedTaskIds: taskIds }),
  }),
  { version: 1 }
);
```

## Store 3: Theme Store (`useThemeStore`)

```typescript
// store/use-theme-store.ts
import { createAppStore } from "@/lib/store-factory";

export type ThemeName =
  | "professional-light"
  | "midnight-dark"
  | "nordic"
  | "sunset"
  | "forest"
  | "ocean"
  | "custom";

interface CustomColors {
  primary?: string;
  background?: string;
  foreground?: string;
  card?: string;
  border?: string;
  accent?: string;
}

interface ThemeState {
  theme: ThemeName;
  customColors: CustomColors;
  fontFamily: string;
  borderRadius: number;
  density: "comfortable" | "compact" | "spacious";

  // Actions
  setTheme: (theme: ThemeName) => void;
  setCustomColors: (colors: Partial<CustomColors>) => void;
  setFontFamily: (font: string) => void;
  setBorderRadius: (radius: number) => void;
  setDensity: (density: ThemeState["density"]) => void;
  resetToDefault: () => void;
}

const defaultTheme: ThemeState = {
  theme: "professional-light",
  customColors: {},
  fontFamily: "Inter, sans-serif",
  borderRadius: 12,
  density: "comfortable",
};

export const useThemeStore = createAppStore<ThemeState>(
  "theme",
  (set) => ({
    ...defaultTheme,

    setTheme: (theme) => set({ theme }),
    setCustomColors: (colors) =>
      set((state) => ({
        customColors: { ...state.customColors, ...colors },
        theme: "custom" as ThemeName,
      })),
    setFontFamily: (fontFamily) => set({ fontFamily }),
    setBorderRadius: (borderRadius) => set({ borderRadius }),
    setDensity: (density) => set({ density }),
    resetToDefault: () => set(defaultTheme),
  }),
  { version: 1 }
);
```

## Store 4: Project Store (`useProjectStore`)

```typescript
// store/use-project-store.ts
import { createAppStore } from "@/lib/store-factory";
import { Project } from "@/types/project";

interface ProjectState {
  projects: Project[];
  activeProjectId: string | null;
  activeView: "board" | "list" | "timeline";

  addProject: (project: Omit<Project, "id" | "createdAt" | "taskCount">) => void;
  updateProject: (id: string, updates: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  setActiveProject: (id: string | null) => void;
  setActiveView: (view: ProjectState["activeView"]) => void;
  reorderProjects: (fromIndex: number, toIndex: number) => void;
}

export const useProjectStore = createAppStore<ProjectState>(
  "projects",
  (set) => ({
    projects: [],
    activeProjectId: null,
    activeView: "board",

    addProject: (project) =>
      set((state) => ({
        projects: [
          {
            ...project,
            id: crypto.randomUUID(),
            createdAt: new Date().toISOString(),
            taskCount: 0,
          },
          ...state.projects,
        ],
      })),

    updateProject: (id, updates) =>
      set((state) => ({
        projects: state.projects.map((p) =>
          p.id === id ? { ...p, ...updates } : p
        ),
      })),

    deleteProject: (id) =>
      set((state) => ({
        projects: state.projects.filter((p) => p.id !== id),
        activeProjectId:
          state.activeProjectId === id ? null : state.activeProjectId,
      })),

    setActiveProject: (id) => set({ activeProjectId: id }),
    setActiveView: (view) => set({ activeView: view }),

    reorderProjects: (fromIndex, toIndex) =>
      set((state) => {
        const projects = [...state.projects];
        const [removed] = projects.splice(fromIndex, 1);
        projects.splice(toIndex, 0, removed);
        return { projects };
      }),
  }),
  { version: 1 }
);
```

## Store 5: Focus Store (`useFocusStore`)

```typescript
// store/use-focus-store.ts
import { createAppStore } from "@/lib/store-factory";

type SessionMode = "focus" | "shortBreak" | "longBreak";

interface FocusSession {
  id: string;
  startTime: number;
  endTime: number | null;
  mode: SessionMode;
  taskId?: string;
}

interface FocusConfig {
  focusDuration: number; // minutes
  shortBreakDuration: number;
  longBreakDuration: number;
  sessionsBeforeLongBreak: number;
}

interface FocusState {
  // Timer state
  isRunning: boolean;
  isPaused: boolean;
  timeRemaining: number; // seconds
  totalDuration: number;
  mode: SessionMode;
  sessionCount: number;
  currentSession: number; // within a set

  // Config
  settings: FocusConfig;

  // History
  sessions: FocusSession[];

  // Ambient
  isAmbientSoundOn: boolean;
  ambientSoundType: "rain" | "coffee-shop" | "white-noise" | "forest" | "none";

  // Actions
  startFocus: () => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  resetTimer: () => void;
  completeSession: () => void;
  skipSession: () => void;
  updateSettings: (settings: Partial<FocusConfig>) => void;
  toggleAmbientSound: () => void;
  setAmbientSound: (type: FocusState["ambientSoundType"]) => void;
  completeSessionWithTask: (taskId?: string) => void;

  // Stats
  totalFocusMinutesToday: number;
  streakDays: number;
  todaySessionCount: number;
}

const DEFAULT_SETTINGS: FocusConfig = {
  focusDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15,
  sessionsBeforeLongBreak: 4,
};

export const useFocusStore = createAppStore<FocusState>(
  "focus",
  (set, get) => ({
    isRunning: false,
    isPaused: false,
    timeRemaining: DEFAULT_SETTINGS.focusDuration * 60,
    totalDuration: DEFAULT_SETTINGS.focusDuration * 60,
    mode: "focus",
    sessionCount: 0,
    currentSession: 1,
    settings: DEFAULT_SETTINGS,
    sessions: [],
    isAmbientSoundOn: false,
    ambientSoundType: "none",

    startFocus: () =>
      set((state) => ({
        isRunning: true,
        isPaused: false,
        mode: state.mode,
      })),

    pauseTimer: () => set({ isPaused: true, isRunning: false }),

    resumeTimer: () => set({ isPaused: false, isRunning: true }),

    resetTimer: () =>
      set((state) => ({
        isRunning: false,
        isPaused: false,
        timeRemaining: state.settings[`${state.mode}Duration`] * 60,
      })),

    completeSession: () =>
      set((state) => {
        const session: FocusSession = {
          id: crypto.randomUUID(),
          startTime: Date.now(),
          endTime: Date.now(),
          mode: state.mode,
        };

        const sessionsCompleted = state.sessions.filter(
          (s) =>
            new Date(s.startTime).toDateString() === new Date().toDateString()
        ).length + 1;

        const newSessionCount = state.sessionCount + 1;
        const newCurrentSession = state.currentSession + 1;

        let nextMode: SessionMode = "focus";
        let nextDuration = state.settings.focusDuration * 60;

        if (state.mode === "focus") {
          if (newCurrentSession > state.settings.sessionsBeforeLongBreak) {
            nextMode = "longBreak";
            nextDuration = state.settings.longBreakDuration * 60;
          } else {
            nextMode = "shortBreak";
            nextDuration = state.settings.shortBreakDuration * 60;
          }
        }

        return {
          sessions: [...state.sessions, session],
          sessionCount: newSessionCount,
          currentSession:
            nextMode === "focus" ? newCurrentSession : 1,
          mode: nextMode,
          timeRemaining: nextDuration,
          totalDuration: nextDuration,
          isRunning: false,
          isPaused: false,
        };
      }),

    skipSession: () =>
      set((state) => {
        let nextMode: SessionMode = "focus";
        let nextDuration = state.settings.focusDuration * 60;

        if (state.mode === "focus") {
          if (state.currentSession >= state.settings.sessionsBeforeLongBreak) {
            nextMode = "longBreak";
            nextDuration = state.settings.longBreakDuration * 60;
          } else {
            nextMode = "shortBreak";
            nextDuration = state.settings.shortBreakDuration * 60;
          }
        }

        return {
          mode: nextMode,
          timeRemaining: nextDuration,
          totalDuration: nextDuration,
          isRunning: false,
          isPaused: false,
        };
      }),

    updateSettings: (newSettings) =>
      set((state) => {
        const updated = { ...state.settings, ...newSettings };
        const isFocusMode = state.mode === "focus";
        return {
          settings: updated,
          timeRemaining: isFocusMode
            ? updated.focusDuration * 60
            : state.timeRemaining,
          totalDuration: isFocusMode
            ? updated.focusDuration * 60
            : state.totalDuration,
        };
      }),

    toggleAmbientSound: () =>
      set((state) => ({ isAmbientSoundOn: !state.isAmbientSoundOn })),

    setAmbientSound: (type) => set({ ambientSoundType: type }),

    completeSessionWithTask: (taskId) =>
      set((state) => {
        const session: FocusSession = {
          id: crypto.randomUUID(),
          startTime: Date.now(),
          endTime: Date.now(),
          mode: state.mode,
          taskId,
        };
        return {
          sessions: [...state.sessions, session],
        };
      }),

    // Derived stats
    totalFocusMinutesToday: (_, get) => {
      const today = new Date().toDateString();
      return get().sessions
        .filter((s) => new Date(s.startTime).toDateString() === today)
        .reduce((total, s) => {
          const end = s.endTime || Date.now();
          return total + (end - s.startTime) / 60000;
        }, 0);
    },

    streakDays: (_, get) => {
      const sessions = get().sessions;
      if (sessions.length === 0) return 0;

      const completedDays = new Set(
        sessions.map((s) => new Date(s.startTime).toDateString())
      );
      let streak = 0;
      const today = new Date();

      for (let i = 0; i < 365; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        if (completedDays.has(date.toDateString())) {
          streak++;
        } else if (i > 0) {
          break;
        }
      }
      return streak;
    },

    todaySessionCount: (_, get) => {
      const today = new Date().toDateString();
      return get().sessions.filter(
        (s) => new Date(s.startTime).toDateString() === today
      ).length;
    },
  }),
  { version: 1 }
);
```

## Store 4: Filter Store (`useFilterStore`)

```typescript
// store/use-filter-store.ts
import { createAppStore } from "@/lib/store-factory";
import { Priority, TaskStatus } from "@/types/task";

interface FilterState {
  sortBy: "dueDate" | "priority" | "createdAt" | "alphabetical";
  sortDirection: "asc" | "desc";
  statusFilters: TaskStatus[];
  priorityFilters: Priority[];
  dateRange: {
    from: Date | null;
    to: Date | null;
  };
  viewMode: "kanban" | "list" | "calendar";

  // Actions
  setSortBy: (sort: FilterState["sortBy"]) => void;
  setSortDirection: (dir: "asc" | "desc") => void;
  toggleStatusFilter: (status: TaskStatus) => void;
  togglePriorityFilter: (priority: Priority) => void;
  setDateRange: (range: { from: Date | null; to: Date | null }) => void;
  setViewMode: (mode: FilterState["viewMode"]) => void;
  resetFilters: () => void;
}

export const useFilterStore = createAppStore<FilterState>(
  "filters",
  (set) => ({
    sortBy: "dueDate",
    sortDirection: "asc",
    statusFilters: [],
    priorityFilters: [],
    dateRange: { from: null, to: null },
    viewMode: "kanban",

    setSortBy: (sortBy) => set({ sortBy }),
    setSortDirection: (sortDirection) => set({ sortDirection }),
    toggleStatusFilter: (status) =>
      set((state) => ({
        statusFilters: state.statusFilters.includes(status)
          ? state.statusFilters.filter((s) => s !== status)
          : [...state.statusFilters, status],
      })),
    togglePriorityFilter: (priority) =>
      set((state) => ({
        priorityFilters: state.priorityFilters.includes(priority)
          ? state.priorityFilters.filter((p) => p !== priority)
          : [...state.priorityFilters, priority],
      })),
    setDateRange: (dateRange) => set({ dateRange }),
    setViewMode: (viewMode) => set({ viewMode }),
    resetFilters: () => set({
      sortBy: "dueDate",
      sortDirection: "asc",
      statusFilters: [],
      priorityFilters: [],
      dateRange: { from: null, to: null },
    }),
  }),
  { version: 1 }
);
```

## Best Practices

1. **Selectors** — Always derive computed state. Don't store what can be computed.
2. **Persist Wisely** — Use `partialize` to exclude volatile state. Never persist API tokens.
3. **Immutable Updates** — Use immer's `produce` for complex mutations.
4. **Split Stores** — One concern per store. Don't create monolithic stores.
5. **Version Control** — Set version for migration support. Add migration logic.
6. **Type Safety** — Full TypeScript inference. No `any` types.
7. **DevTools** — Always use `devtools` middleware in development.
8. **Hydration** — For SSR, use `hydrate` from `zustand/shallow` to prevent flickering.

## Performance Rules
- Use shallow comparison selectors to prevent unnecessary re-renders
- Don't store derived data that can be computed
- Split large stores into smaller, focused stores
- Use `get()` instead of subscribing when reading state inside actions
- Limit subscriber count by using `useShallow` from `zustand/shallow`

This skill ensures the Todo Website has a robust, scalable, and performant global state management layer.