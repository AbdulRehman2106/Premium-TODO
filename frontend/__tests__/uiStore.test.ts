import { describe, it, expect, beforeEach } from 'vitest';
import { useUIStore } from '@/stores/uiStore';

beforeEach(() => {
  useUIStore.setState({
    sidebarOpen: true,
    commandPaletteOpen: false,
    newTaskModalOpen: false,
    editingTaskId: null,
  });
});

describe('uiStore', () => {
  it('starts with sidebar open', () => {
    expect(useUIStore.getState().sidebarOpen).toBe(true);
  });

  it('toggleSidebar flips state', () => {
    useUIStore.getState().toggleSidebar();
    expect(useUIStore.getState().sidebarOpen).toBe(false);
    useUIStore.getState().toggleSidebar();
    expect(useUIStore.getState().sidebarOpen).toBe(true);
  });

  it('setNewTaskModalOpen controls modal', () => {
    useUIStore.getState().setNewTaskModalOpen(true);
    expect(useUIStore.getState().newTaskModalOpen).toBe(true);
  });

  it('setEditingTaskId stores editing task', () => {
    useUIStore.getState().setEditingTaskId('task-123');
    expect(useUIStore.getState().editingTaskId).toBe('task-123');
  });
});
