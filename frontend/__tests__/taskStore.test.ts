import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useTaskStore } from '@/stores/taskStore';
import { useAuthStore } from '@/stores/authStore';

beforeEach(() => {
  useAuthStore.setState({ token: null, refreshToken: null, user: null, isGuest: false, isLoading: false, error: null });
  useTaskStore.setState({ tasks: [] });
  if (typeof window !== 'undefined') localStorage.clear();
});

describe('taskStore', () => {
  it('starts with empty tasks', () => {
    expect(useTaskStore.getState().tasks).toEqual([]);
  });

  it('deleteAllTasks clears all tasks', () => {
    useTaskStore.setState({ tasks: [{ id: '1', title: 'Test', status: 'todo', priority: 'medium', date: '2026-06-20', time: '10:00', recurrence: 'none', reminderTime: 5, tags: [], attachments: [], description: '' } as any] });
    useTaskStore.getState().deleteAllTasks();
    expect(useTaskStore.getState().tasks).toEqual([]);
  });

  it('saveGuestTask adds to localStorage', () => {
    const id = useTaskStore.getState().saveGuestTask({ title: 'Guest Task', status: 'todo', priority: 'medium', date: '2026-06-20', time: '10:00', recurrence: 'none', reminderTime: 5, tags: [], attachments: [], description: '' } as any);
    expect(id).toBeDefined();
    const stored = JSON.parse(localStorage.getItem('neural_guest_tasks') || '[]');
    expect(stored.length).toBe(1);
    expect(stored[0].title).toBe('Guest Task');
  });

  it('clearGuestTasks empties localStorage', () => {
    useTaskStore.getState().saveGuestTask({ title: 'Test', status: 'todo', priority: 'medium', date: '2026-06-20', time: '10:00', recurrence: 'none', reminderTime: 5, tags: [], attachments: [], description: '' } as any);
    useTaskStore.getState().clearGuestTasks();
    const stored = JSON.parse(localStorage.getItem('neural_guest_tasks') || '[]');
    expect(stored.length).toBe(0);
  });
});
