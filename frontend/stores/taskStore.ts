import { create } from "zustand";
import { useAuthStore } from "./authStore";
import { useGamificationStore } from "./gamificationStore";
import { useCelebrationStore } from "./celebrationStore";
import { API_URL } from "@/lib/config";
import { apiFetch } from "@/lib/api";

export type Task = {
  id: string;
  title: string;
  description: string;
  status: 'todo' | 'in-progress' | 'done';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  date: string;
  time: string;
  recurrence: string;
  reminderTime: number;
  tags: string[];
  attachments: string[];
  projectId?: string;
};

interface TaskState {
  tasks: Task[];
  fetchTasks: () => Promise<void>;
  addTask: (task: Omit<Task, 'id'>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  deleteAllTasks: () => void;
  editTask: (id: string, task: Partial<Omit<Task, 'id'>>) => Promise<void>;
  getGuestTasks: () => Task[];
  mergeGuestTasks: (token: string) => Promise<{ merged: number; total: number }>;
  clearGuestTasks: () => void;
  saveGuestTask: (task: Omit<Task, 'id'>) => string;
  getGuestTaskCount: () => number;
}

const GUEST_TASKS_KEY = "neural_guest_tasks";

function guestStorage() {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(GUEST_TASKS_KEY) || "[]");
  } catch { return []; }
}

function saveToStorage(tasks: Task[]) {
  if (typeof window !== "undefined") {
    localStorage.setItem(GUEST_TASKS_KEY, JSON.stringify(tasks));
  }
}

/** Convert frontend camelCase task to backend snake_case payload */
function toSnakeCase(task: Partial<Omit<Task, 'id'>>) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const body: Record<string, any> = {};
  if (task.title !== undefined) body.title = task.title;
  if (task.description !== undefined) body.description = task.description;
  if (task.status !== undefined) body.status = task.status;
  if (task.priority !== undefined) body.priority = task.priority;
  if (task.date !== undefined) body.date = task.date;
  if (task.time !== undefined) body.time = task.time;
  if (task.recurrence !== undefined) body.recurrence = task.recurrence;
  if (task.reminderTime !== undefined) body.reminder_time = task.reminderTime;
  if (task.tags !== undefined) body.tags = task.tags;
  if (task.attachments !== undefined) body.attachments = task.attachments;
  if (task.projectId !== undefined) body.project_id = task.projectId;
  return body;
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],

  fetchTasks: async () => {
    const { token, isGuest } = useAuthStore.getState();
    if (!token && !isGuest) return;
    if (isGuest) {
      set({ tasks: guestStorage() });
      return;
    }
    try {
      const response = await apiFetch("/tasks/");
      if (response.ok) {
        set({ tasks: await response.json() });
      }
    } catch (error) {
      console.error("Failed to fetch tasks:", error);
    }
  },

  addTask: async (task) => {
    const { token, isGuest } = useAuthStore.getState();
    if (isGuest) {
      get().saveGuestTask(task);
      set({ tasks: guestStorage() });
      return;
    }
    if (!token) return;
    try {
      const response = await apiFetch("/tasks/", {
        method: "POST",
        body: JSON.stringify(toSnakeCase(task)),
      });
      if (response.ok) await get().fetchTasks();
    } catch (error) {
      console.error("Failed to add task:", error);
    }
  },

  deleteTask: async (id) => {
    const { token, isGuest } = useAuthStore.getState();
    if (isGuest) {
      const tasks = guestStorage().filter((t: Task) => t.id !== id);
      saveToStorage(tasks);
      set({ tasks });
      return;
    }
    if (!token) return;
    try {
      const response = await apiFetch(`/tasks/${id}`, {
        method: "DELETE",
      });
      if (response.ok) {
        set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) }));
      }
    } catch (error) {
      console.error("Failed to delete task:", error);
    }
  },

  deleteAllTasks: () => {
    set({ tasks: [] });
  },

  editTask: async (id, updatedTask) => {
    const { token, isGuest } = useAuthStore.getState();

    // Check if task is being marked as done
    if (updatedTask.status === "done") {
      const currentTask = get().tasks.find((t) => t.id === id);
      if (currentTask && currentTask.status !== "done") {
        useGamificationStore.getState().completeTask();
        useCelebrationStore.getState().celebrate();
      }
    }

    if (isGuest) {
      const tasks = guestStorage().map((t: Task) => t.id === id ? { ...t, ...updatedTask } : t);
      saveToStorage(tasks);
      set({ tasks });
      return;
    }
    if (!token) return;
    try {
      const response = await apiFetch(`/tasks/${id}`, {
        method: "PATCH",
        body: JSON.stringify(toSnakeCase(updatedTask)),
      });
      if (response.ok) await get().fetchTasks();
    } catch (error) {
      console.error("Failed to edit task:", error);
    }
  },

  // ─── Guest helpers ───
  getGuestTasks: () => guestStorage(),

  getGuestTaskCount: () => guestStorage().length,

  saveGuestTask: (task) => {
    const id = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    const tasks = [...guestStorage(), { ...task, id } as Task];
    saveToStorage(tasks);
    return id;
  },

  clearGuestTasks: () => {
    saveToStorage([]);
  },

  mergeGuestTasks: async (token: string) => {
    const guestTasks = guestStorage();
    let merged = 0;
    for (const task of guestTasks) {
      try {
        const res = await fetch(`${API_URL}/tasks/`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify(toSnakeCase(task)),
        });
        if (res.ok) merged++;
      } catch { /* skip failed */ }
    }
    saveToStorage([]);
    return { merged, total: guestTasks.length };
  },
}));
