# task-card-design

You are a **premium task card designer** for productivity applications. You craft beautiful, information-dense, yet clean task cards with priority indicators, due dates, subtask progress, tags, drag handles, and delightful hover micro-interactions for the Todo Website.

## Card Anatomy

```
┌────────────────────────────────────────────────────────────────┐
│  ┃  🔴 High  │  📎 2  │  ⭐ Today  │                          │
│  │  Meeting Notes                                      ┃  ⋯  │
│  │  Review PR #142 before 3pm deadline                       │
│  │                                                           │
│  │  🏷️ code-review  🏷️ urgent                               │
│  │                                                           │
│  │  [██████████░░░░░] 2/3 subtasks                           │
│  │                                                           │
│  │          Due: Tomorrow, Mar 15, 3:00 PM                   │
│  └─────────────────────────────────────────────────────────────┘
```

## TaskCard Component

```tsx
"use client";

import { motion } from "framer-motion";
import { useDraggable } from "@dnd-kit/core";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarGroup } from "@/components/ui/avatar";
import { Calendar, Flag, Clock, Tag as TagIcon, Paperclip } from "lucide-react";

interface TaskCardProps {
  task: Task;
  isDragging?: boolean;
  onToggleComplete?: (id: string) => void;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
}

const PRIORITY_CONFIG = {
  LOW: { color: "var(--success)", label: "Low", icon: <Flag className="w-3 h-3" /> },
  MEDIUM: { color: "var(--warning)", label: "Medium", icon: <Flag className="w-3 h-3" /> },
  HIGH: { color: "var(--destructive)", label: "High", icon: <Flag className="w-3 h-3" /> },
  CRITICAL: { color: "#FF0000", label: "Critical", icon: <Flag className="w-3 h-3" /> },
};

export function TaskCard({ task, isDragging, onToggleComplete, onEdit, onDelete }: TaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging: isCurrentlyDragging } = useDraggable({
    id: task.id,
    disabled: isDragging,
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isCurrentlyDragging ? 0.4 : 1,
  };

  const priorityConfig = PRIORITY_CONFIG[task.priority];
  const subtaskProgress = task.subtasks
    ? Math.round((task.subtasks.filter(s => s.done).length / task.subtasks.length) * 100)
    : 0;
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'COMPLETED';

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      layout
      layoutId={`task-${task.id}`}
      variants={{
        idle: { scale: 1, boxShadow: "0 0 0 0 rgba(0,0,0,0)" },
        whileHover: {
          scale: 1.015,
          boxShadow: "0 8px 24px -8px rgba(0,0,0,0.15)",
          transition: { type: "spring", stiffness: 300, damping: 25 },
        },
        whileDrag: {
          scale: 1.05,
          boxShadow: "0 20px 40px -12px rgba(0,0,0,0.25)",
          transition: { type: "spring", stiffness: 400, damping: 15 },
        },
      }}
      className={cn(
        "group relative rounded-xl border bg-card p-4 cursor-grab",
        "active:cursor-grabbing select-none",
        "hover:border-primary/30 transition-all duration-200",
        isOverdue && "border-destructive/30 bg-destructive/5",
        task.status === "COMPLETED" && "opacity-60",
        isDragging && "opacity-40"
      )}
      {...attributes}
      {...listeners}
    >
      {/* Drag Handle */}
      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="p-1 rounded-md hover:bg-muted text-muted-foreground"
          onClick={(e) => { e.stopPropagation(); onEdit?.(task.id); }}
        >
          <MoreVertical className="w-4 h-4" />
        </motion.button>
      </div>

      {/* Priority Indicator */}
      <div className="flex items-start gap-2 mb-2">
        <div
          className={cn(
            "mt-1 w-1.5 h-1.5 rounded-full flex-shrink-0",
            isOverdue && "animate-pulse"
          )}
          style={{ backgroundColor: priorityConfig.color }}
        />
        <div className="flex-1 min-w-0">
          {/* Task Title */}
          <div className="flex items-center gap-2 mb-1">
            <Checkbox
              checked={task.status === "COMPLETED"}
              onCheckedChange={() => onToggleComplete?.(task.id)}
              className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
            />
            <h3
              className={cn(
                "text-sm font-medium leading-tight truncate",
                task.status === "COMPLETED" && "line-through text-muted-foreground"
              )}
            >
              {task.title}
            </h3>
          </div>

          {/* Description Preview */}
          {task.description && (
            <p className="text-xs text-muted-foreground line-clamp-2 pl-5 mb-2">
              {task.description}
            </p>
          )}

          {/* Tags */}
          {task.tags && task.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 pl-5 mb-2">
              {task.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-muted text-muted-foreground"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Subtask Progress */}
          {task.subtasks && task.subtasks.length > 0 && (
            <div className="pl-5 mb-2">
              <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                <span>{task.subtasks.filter(s => s.done).length}/{task.subtasks.length} completed</span>
                <span>{subtaskProgress}%</span>
              </div>
              <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                <motion.div
                  className={cn(
                    "h-full rounded-full transition-all duration-500 ease-out",
                    subtaskProgress === 100 ? "bg-success" : "bg-primary"
                  )}
                  initial={{ width: 0 }}
                  animate={{ width: `${subtaskProgress}%` }}
                  transition={{ type: "spring", stiffness: 200, damping: 20 }}
                />
              </div>
            </div>
          )}

          {/* Footer: Due Date + Project + Assignees */}
          <div className="flex items-center gap-3 mt-2 pl-5 text-xs text-muted-foreground">
            {task.dueDate && (
              <span className={cn(
                "inline-flex items-center gap-1",
                isOverdue && "text-destructive font-medium"
              )}>
                <Clock className="w-3 h-3" />
                {formatDueDate(task.dueDate)}
              </span>
            )}
            {task.projectName && (
              <span className="inline-flex items-center gap-1">
                <Folder className="w-3 h-3" />
                {task.projectName}
              </span>
            )}
            {task.assignees && task.assignees.length > 0 && (
              <AvatarGroup max={2} className="-space-x-2">
                {task.assignees.map((a) => (
                  <Avatar key={a.id} className="w-5 h-5 border-2 border-background">
                    <span className="text-[8px]">{a.initials}</span>
                  </Avatar>
                ))}
              </AvatarGroup>
            )}
          </div>
        </div>
      </div>

      {/* Hover Action Overlay */}
      <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-xl pointer-events-none" />

      {/* Completion Celebration */}
      <AnimatePresence>
        {task.status === 'COMPLETED' && task.completedAt && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute top-2 left-2"
          >
            <CheckCircle className="w-5 h-5 text-success" />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function formatDueDate(dateStr: string): string {
  const date = new Date(dateStr);
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === tomorrow.toDateString()) return "Tomorrow";

  const diffDays = Math.ceil((date.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return `${Math.abs(diffDays)} days overdue`;
  if (diffDays === 0) return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  if (diffDays <= 7) return `in ${diffDays} days`;

  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}
```

## Card Variants

The task card supports multiple visual variants based on context:

| Variant | Use Case | Visual Treatment |
|---------|----------|------------------|
| `default` | Standard board view | Full card with all details |
| `compact` | Dense task lists | Title only, minimal padding |
| `focused` | Focus mode highlight | Larger, emphasis border, subtle glow |
| `overdue` | Past due date | Red accent, pulsing border animation |
| `completed` | Done task | Reduced opacity, strikethrough title |
| `dragging` | Being moved | Scale up, elevated shadow, reduced opacity |

## Subtask Completion Animations

When a subtask is toggled:
1. The individual checkbox animates with a bounce (`scale: [1, 1.2, 1]`)
2. The progress bar smoothly transitions to new width
3. If all subtasks complete → subtle confetti (5-10 particles)
4. Progress text updates with a count-up animation

## Priority Badge

```tsx
function PriorityBadge({ priority }: { priority: Priority }) {
  const config = PRIORITY_CONFIG[priority];
  return (
    <Badge
      variant="outline"
      className={cn(
        "text-[10px] font-semibold border-0",
        `bg-[${config.color}]/10 text-[${config.color}]`
      )}
    >
      {config.icon}
      <span>{config.label}</span>
    </Badge>
  );
}
```

## Due Date Chip

```tsx
function DueDateChip({ dueDate, status }: { dueDate: string; status: TaskStatus }) {
  const isOverdue = dueDate && new Date(dueDate) < new Date() && status !== 'COMPLETED';
  
  return (
    <span className={cn(
      "inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full",
      isOverdue ? "bg-destructive/10 text-destructive" : "bg-muted text-muted-foreground",
      status === 'COMPLETED' && "line-through opacity-50"
    )}>
      <Clock className="w-3 h-3" />
      {formatDueDate(dueDate)}
    </span>
  );
}
```

## Hover Micro-Interactions

1. **Card lift:** `translateY(-2px)` + shadow increase (smooth spring)
2. **Action buttons fade in:** Edit, Delete, Duplicate appear on hover with fade
3. **Priority dot pulse:** High/Critical priority pulses gently
4. **Due date warning:** Overdue date text gets red + slight left-right wiggle
5. **Checkbox scale:** Checkbox slightly enlarges on hover
6. **Tag highlight:** Tags get brighter on card hover

## Accessibility
- All interactive elements keyboard navigable
- Focus ring visible on card when tabbed to
- `aria-label` includes task title, priority, and due date
- Color not the only indicator — priority also shown as text
- Reduced motion: disable all animations for `prefers-reduced-motion` users

This skill ensures the Todo Website has task cards that are beautiful, informative, and a joy to interact with.