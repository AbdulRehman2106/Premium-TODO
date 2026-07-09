import { Task } from '@/stores/taskStore';

/**
 * Analyzes tasks and provides AI-driven insights for rescheduling and prioritization.
 * 
 * @param tasks - The list of tasks to analyze.
 * @returns An array of insight strings.
 */
export function analyzeTasks(tasks: Task[]): string[] {
  const insights: string[] = [];
  const now = new Date();
  // Reset time to start of day for accurate comparison
  now.setHours(0, 0, 0, 0);

  // 1. High-priority tasks that are overdue
  const overdueHighPriority = tasks.filter(t =>
    t.status !== 'done' &&
    new Date(t.date) < now &&
    (t.priority === 'high' || t.priority === 'urgent')
  );
  
  if (overdueHighPriority.length > 0) {
    insights.push(`High-priority tasks are overdue: ${overdueHighPriority.map(t => t.title).join(', ')}`);
  }

  // 2. Urgent tasks due within the next 48 hours
  const soon = new Date(now.getTime() + 48 * 60 * 60 * 1000);
  const urgentSoon = tasks.filter(t =>
    t.status !== 'done' &&
    t.priority === 'urgent' &&
    new Date(t.date) >= now &&
    new Date(t.date) <= soon
  );
  
  if (urgentSoon.length > 0) {
    insights.push(`Urgent tasks due soon: ${urgentSoon.map(t => t.title).join(', ')}`);
  }

  // 3. Heuristic: Too many tasks in 'todo'
  const todoTasks = tasks.filter(t => t.status === 'todo');
  if (todoTasks.length > 5) {
    insights.push('You have many tasks in "todo". Consider breaking them down or rescheduling some for later.');
  }

  return insights;
}
