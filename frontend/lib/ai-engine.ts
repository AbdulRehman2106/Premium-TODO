import type { Task } from '@/stores/taskStore';

export const parseTaskCommand = (input: string): Partial<Task> => {
  const lowerInput = input.toLowerCase();

  const task: Partial<Task> = {
    title: input,
    priority: 'medium',
    tags: [],
  };

  if (lowerInput.includes('urgent') || lowerInput.includes('asap')) task.priority = 'urgent';
  if (lowerInput.includes('fix') || lowerInput.includes('bug')) task.tags = ['bug'];
  if (lowerInput.includes('design')) task.tags = ['ui', 'design'];

  return task;
};
