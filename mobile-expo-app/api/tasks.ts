import { fetchWithAuth } from './client';

export interface Task {
  id: string;
  title: string;
  description: string;
  status: 'todo' | 'in-progress' | 'done';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  date: string;
  time: string;
}

export interface CreateTaskPayload {
  title: string;
  description?: string;
  status?: string;
  priority?: string;
  date: string;
  time: string;
}

export async function getTasks(): Promise<Task[]> {
  const res = await fetchWithAuth('/tasks/');
  if (!res.ok) throw new Error('Failed to fetch tasks');
  return res.json();
}

export async function createTask(task: CreateTaskPayload): Promise<Task> {
  const res = await fetchWithAuth('/tasks/', {
    method: 'POST',
    body: JSON.stringify({ ...task, recurrence: 'none', reminder_time: 5 }),
  });
  if (!res.ok) throw new Error('Failed to create task');
  return res.json();
}

export async function deleteTask(id: string): Promise<void> {
  const res = await fetchWithAuth(`/tasks/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete task');
}
