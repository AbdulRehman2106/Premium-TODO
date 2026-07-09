import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type ViewMode = 'grid' | 'floating' | 'orbit';

export interface Subtask { id: number; title: string; completed: boolean; }

export interface Task {
  id: number;
  title: string;
  category: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'todo' | 'in-progress' | 'review' | 'completed';
  dueDate: string;
  dueTime: string;
  tags: string[];
  subtasks: Subtask[];
  recurring: 'none' | 'daily' | 'weekly' | 'monthly';
  activityLog: { action: string; timestamp: number }[];
  dependencies: number[];
  timeEstimate: number;
  archived: boolean;
  attachments: string[];
}

interface AppState {
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  isFocusMode: boolean;
  setFocusMode: (f: boolean) => void;
  isCommandBarOpen: boolean;
  setCommandBarOpen: (open: boolean) => void;
  isAISidebarOpen: boolean;
  setAISidebarOpen: (open: boolean) => void;
  
  tasks: Task[];
  addTask: (task: Omit<Task, 'id' | 'status' | 'subtasks' | 'activityLog' | 'archived' | 'attachments'>) => void;
  updateTask: (id: number, updates: Partial<Task>) => void;
  deleteTask: (id: number) => void;
  clearAllTasks: () => void;
  completeTask: (id: number) => void;
  reorderTasks: (tasks: Task[]) => void;
  
  selectedTask: Task | null;
  setSelectedTask: (task: Task | null) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      viewMode: 'grid',
      setViewMode: (mode) => set({ viewMode: mode }),
      isFocusMode: false,
      setFocusMode: (f) => set({ isFocusMode: f }),
      isCommandBarOpen: false,
      setCommandBarOpen: (open) => set({ isCommandBarOpen: open }),
      isAISidebarOpen: false,
      setAISidebarOpen: (open) => set({ isAISidebarOpen: open }),
      
      tasks: [
        {
          id: 1,
          title: "Design System Reveal",
          category: "Design",
          description: "Finalize the 3D aesthetic and cinematic motion rules.",
          priority: "high",
          status: "todo",
          dueDate: "2026-06-10",
          dueTime: "14:00",
          tags: ["ui", "pro"],
          subtasks: [],
          recurring: "none",
          activityLog: [],
          dependencies: [],
          timeEstimate: 4,
          archived: false,
          attachments: []
        },
        {
          id: 2,
          title: "Neural Engine Core",
          category: "AI",
          description: "Optimize NLP parsing weights for 99% accuracy.",
          priority: "urgent",
          status: "in-progress",
          dueDate: "2026-06-12",
          dueTime: "09:00",
          tags: ["ai", "core"],
          subtasks: [],
          recurring: "none",
          activityLog: [],
          dependencies: [],
          timeEstimate: 8,
          archived: false,
          attachments: []
        }
      ],
      
      addTask: (task) => set((state) => ({ 
        tasks: [...state.tasks, { 
            ...task, 
            id: Date.now(), 
            status: 'todo', 
            subtasks: [], 
            activityLog: [{ action: 'Created', timestamp: Date.now() }],
            dependencies: [],
            archived: false,
            attachments: []
        }] 
      })),
      updateTask: (id, updates) => set((state) => ({
        tasks: state.tasks.map(t => t.id === id ? { 
            ...t, 
            ...updates, 
            activityLog: [...t.activityLog, { action: 'Updated', timestamp: Date.now() }] 
        } : t)
      })),
      deleteTask: (id) => set((state) => ({
        tasks: state.tasks.filter(t => t.id !== id)
      })),
      clearAllTasks: () => set({ tasks: [] }),
      completeTask: (id) => set((state) => ({
        tasks: state.tasks.map(t => t.id === id ? { 
            ...t, 
            status: 'completed',
            activityLog: [...t.activityLog, { action: 'Completed', timestamp: Date.now() }] 
        } : t)
      })),
      reorderTasks: (tasks) => set({ tasks }),
      selectedTask: null,
      setSelectedTask: (task) => set({ selectedTask: task }),
    }),
    { name: 'todo-storage' }
  )
);
