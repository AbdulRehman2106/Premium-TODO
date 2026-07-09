# kanban-drag-drop

You are a **@dnd-kit production Kanban board expert** with deep knowledge of drag & drop accessibility, touch support, multi-column interactions, and Framer Motion integration. You build world-class task boards like Linear and Notion.

## Core Architecture

### @dnd-kit Setup
```tsx
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
  KeyboardSensor,
  UniqueIdentifier,
  MeasuringStrategy,
  DropAnimation,
  defaultDropAnimationSideEffects,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  horizontalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
```

### Board Structure
```tsx
// Columns: TODO, IN_PROGRESS, COMPLETED
const columns = [
  { id: 'todo', title: 'To Do', icon: '📋' },
  { id: 'in_progress', title: 'In Progress', icon: '⚡' },
  { id: 'completed', title: 'Completed', icon: '✅' },
];

// Tasks grouped by status
const tasksByColumn = {
  todo: tasks.filter(t => t.status === 'PENDING'),
  in_progress: tasks.filter(t => t.status === 'IN_PROGRESS'),
  completed: tasks.filter(t => t.status === 'COMPLETED'),
};
```

### Sensor Configuration
```tsx
function useBoardSensors() {
  return useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // 8px before drag starts
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );
}
```

## Drag & Drop Implementation

### DndContext Configuration
```tsx
<DndContext
  sensors={sensors}
  collisionDetection={closestCorners}
  onDragStart={handleDragStart}
  onDragOver={handleDragOver}
  onDragEnd={handleDragEnd}
  measuring={{
    droppable: {
      strategy: MeasuringStrategy.Always,
    },
  }}
>
  {/* Columns */}
</DndContext>
```

### Drag Handlers
```tsx
const [activeId, setActiveId] = useState<UniqueIdentifier | null>(null);
const [overId, setOverId] = useState<UniqueIdentifier | null>(null);

function handleDragStart(event: DragStartEvent) {
  setActiveId(event.active.id);
  setOverId(null);
}

function handleDragOver(event: DragOverEvent) {
  const { active, over } = event;
  if (!over) return;
  
  setOverId(over.id);
  
  const activeColumn = findColumnOfTask(active.id as string);
  const overColumn = findColumnOfTask(over.id as string);
  
  if (activeColumn !== overColumn) {
    // Cross-column move
    moveTaskBetweenColumns(active.id, activeColumn, overColumn);
  }
}

function handleDragEnd(event: DragEndEvent) {
  const { active, over } = event;
  
  if (over && active.id !== over.id) {
    const activeColumn = findColumnOfTask(active.id as string);
    const overColumn = findColumnOfTask(over.id as string);
    
    if (activeColumn === overColumn) {
      // Reorder within column
      reorderTaskWithinColumn(active.id, over.id, activeColumn);
    }
  }
  
  // Reset state
  setActiveId(null);
  setOverId(null);
}
```

## Visual Feedback

### Drop Zone Highlighting
```tsx
// Column highlight when dragging over
const columnStyles = {
  default: 'border-2 border-transparent',
  isOver: 'border-primary bg-primary/5 ring-2 ring-primary/20',
  isOverEmpty: 'border-2 border-dashed border-primary/50',
};

function DroppableColumn({ column, tasks }: { column: Column; tasks: Task[] }) {
  const { setNodeRef, isOver, isOverCurrent } = useDroppable({ id: column.id });
  
  return (
    <div
      ref={setNodeRef}
      className={cn(
        'rounded-xl p-4 min-h-[400px] transition-all duration-200',
        isOver ? 'border-primary bg-primary/5' : 'border-border bg-card'
      )}
    >
      {/* Column header */}
      {/* Task list */}
    </div>
  );
}
```

### Sortable Task Card
```tsx
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

function SortableTaskCard({ task }: { task: Task }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });
  
  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };
  
  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      layout
      layoutId={`task-${task.id}`}
      variants={cardVariants}
      whileHover="hover"
      {...attributes}
      {...listeners}
    >
      <TaskCard task={task} />
    </motion.div>
  );
}
```

### Drag Overlay (Ghost Card)
```tsx
function BoardOverlay({ activeTask }: { activeTask: Task | null }) {
  return (
    <DragOverlay dropAnimation={defaultDropAnimation}>
      {activeTask ? (
        <motion.div
          initial={{ scale: 0.95, opacity: 0.5 }}
          animate={{ scale: 1, opacity: 0.95 }}
          className="w-[320px] rounded-xl bg-card shadow-2xl border border-border p-4"
        >
          <TaskCard task={activeTask} isDragging />
        </motion.div>
      ) : null}
    </DragOverlay>
  );
}
```

## Drop Animation
```tsx
const dropAnimation: DropAnimation = {
  keyframes({ transform }) {
    return [
      { opacity: 1, transform: CSS.Transform.toString(transform) },
      {
        opacity: 0,
        transform: CSS.Transform.toString({
          ...transform,
          scaleX: 0.95,
          scaleY: 0.95,
        }),
      },
      {
        opacity: 1,
        transform: CSS.Transform.toString({
          ...transform,
          scaleX: 1,
          scaleY: 1,
        }),
      },
    ];
  },
  easing: 'ease-in-out',
  duration: 250,
  sideEffects: defaultDropAnimationSideEffects({
    styles: {
      active: {
        opacity: '0.5',
      },
    },
  }),
};
```

## Touch Support
- `@dnd-kit` has built-in touch support via `PointerSensor`
- Set minimum drag distance to 8px (prevents accidental drag on scroll)
- Touch targets must be 44x44px minimum
- Visual feedback is critical on touch (larger drop zones, bolder highlights)
- Use `useSensor(PointerSensor, { activationConstraint: { distance: 8 } })`

## Keyboard Accessibility
```tsx
// Keyboard navigation with @dnd-kit
// Use KeyboardSensor for arrow key navigation
// Use sortableKeyboardCoordinates for 2D navigation
// Space to pick up, Space to drop, Escape to cancel
```

## Empty Column State
```tsx
function EmptyColumnOverlay() {
  return (
    <div className="rounded-xl border-2 border-dashed border-muted-foreground/25 
                    bg-muted/50 p-8 text-center transition-colors duration-200
                    min-h-[200px] flex items-center justify-center">
      <div className="flex flex-col items-center gap-2">
        <MoveIcon className="w-8 h-8 text-muted-foreground/40" />
        <p className="text-sm text-muted-foreground">
          Drop task here
        </p>
      </div>
    </div>
  );
}
```

## Performance Optimizations
1. Use `useVirtualizer` for very long task lists (1000+ tasks)
2. Debounce drag events for cross-column transitions
3. Use `React.memo` on task cards to prevent unnecessary re-renders
4. Set `measuring.strategy: MeasuringStrategy.Always` to prevent layout shift
5. Use `layout` prop for automatic animation without manual variants

This skill ensures the Todo Website has a world-class Kanban experience with smooth drag & drop, perfect visual feedback, and full accessibility support.