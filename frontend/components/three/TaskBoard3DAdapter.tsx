'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useAppStore, Task as StoreTask } from '@/lib/store';
import { TaskBoard3D } from './TaskBoard3D';

interface ExternalTask {
  id: string;
  title: string;
  description?: string;
  status?: string;
  priority?: string;
  date?: string;
  time?: string;
  tags?: string[];
}

interface TaskBoard3DAdapterProps {
  tasks: ExternalTask[];
}

function mapStatus(s: string): StoreTask['status'] {
  switch (s) {
    case 'done':
    case 'completed':
      return 'completed';
    case 'in-progress':
    case 'in_progress':
      return 'in-progress';
    case 'review':
      return 'review';
    default:
      return 'todo';
  }
}

function mapPriority(s: string): StoreTask['priority'] {
  switch (s) {
    case 'urgent':
      return 'urgent';
    case 'high':
      return 'high';
    case 'medium':
      return 'medium';
    default:
      return 'low';
  }
}

export default function TaskBoard3DAdapter({ tasks }: TaskBoard3DAdapterProps) {
  const setTasks = useAppStore((s) => s.reorderTasks);
  const currentTasks = useAppStore((s) => s.tasks);
  const mountTime = useRef(Date.now());

  const storeTasks = useMemo(() => {
    return tasks.map((t, idx) => {
      const existing = currentTasks.find((ct) => String(ct.id) === String(t.id));
      if (existing) return existing;

      const storeTask: StoreTask = {
        id: idx + 1,
        title: t.title,
        category: t.tags?.[0] || 'General',
        description: t.description || '',
        priority: mapPriority(t.priority || 'medium'),
        status: mapStatus(t.status || 'todo'),
        dueDate: t.date || '',
        dueTime: t.time || '',
        tags: t.tags || [],
        subtasks: [],
        recurring: 'none',
        activityLog: [{ action: 'Synced', timestamp: mountTime.current }],
        dependencies: [],
        timeEstimate: 0,
        archived: false,
        attachments: [],
      };
      return storeTask;
    });
  }, [tasks, currentTasks]);

  useEffect(() => {
    const tasksJson = JSON.stringify(storeTasks);
    const currentJson = JSON.stringify(currentTasks);
    if (tasksJson !== currentJson) {
      setTasks(storeTasks);
    }
  }, [storeTasks, setTasks, currentTasks]);

  return <TaskBoard3D />;
}
