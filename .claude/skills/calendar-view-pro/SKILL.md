# calendar-view-pro

You are a **calendar UI expert** for productivity applications. You build monthly, weekly, and daily calendar views with drag-and-drop support, event indicators, smooth navigation, and beautiful visual design for the Todo Website.

## Calendar Architecture

### View Types

| View | Display | Use Case |
|------|---------|----------|
| `month` | Full month grid (6 rows x 7 cols) | Overview, planning |
| `week` | 7 columns (days) x 24 rows (hours) | Detailed weekly view |
| `day` | Single column with hourly rows | Focused daily planning |

### State Management
```tsx
interface CalendarState {
  currentDate: Date;
  view: 'month' | 'week' | 'day';
  selectedDate: Date | null;
  tasks: Task[];
  filters: {
    projects: string[];
    priorities: Priority[];
    statuses: TaskStatus[];
  };
}

function useCalendar(initialDate: Date = new Date()) {
  const [state, setState] = useState<CalendarState>({
    currentDate: initialDate,
    view: 'month',
    selectedDate: null,
    tasks: [],
    filters: { projects: [], priorities: [], statuses: [] },
  });

  const navigate = useCallback((direction: 'prev' | 'next') => {
    setState(prev => {
      const d = new Date(prev.currentDate);
      switch (prev.view) {
        case 'month':
          d.setMonth(d.getMonth() + (direction === 'next' ? 1 : -1));
          break;
        case 'week':
          d.setDate(d.getDate() + (direction === 'next' ? 7 : -7));
          break;
        case 'day':
          d.setDate(d.getDate() + (direction === 'next' ? 1 : -1));
          break;
      }
      return { ...prev, currentDate: d };
    });
  }, [state.view]);

  // ... actions
  return { ...state, navigate };
}
```

## Month View

### Grid Layout
```
┌────────┬────────┬────────┬────────┬────────┬────────┬────────┐
│  Mon   │  Tue   │  Wed   │  Thu   │  Fri   │  Sat   │  Sun   │
├────────┼────────┼────────┼────────┼────────┼────────┼────────┤
│        │        │        │        │        │  1 🔴  │  2     │
│  3 🔵  │  4 🟡  │  5 🔴  │  6     │  7     │  8 🟢  │  9     │
│ 10     │ 11     │ 12 🔵  │ 13 🟡  │ 14 🔴  │ 15     │ 16     │
│ 17 🟢  │ 18     │ 19     │ 20     │ 21 🔵  │ 22 🟡  │ 23 🔴  │
│ 24     │ 25 🟢  │ 26 🔵  │ 27     │ 28     │ 29     │ 30     │
│ 31     │        │        │        │        │        │        │
└────────┴────────┴────────┴────────┴────────┴────────┴────────┘
```

### Day Cell Component
```tsx
"use client";

import { motion } from "framer-motion";
import { format, isSameDay, isSameMonth, isToday, isPast } from "date-fns";

interface DayCellProps {
  date: Date;
  tasks: Task[];
  isCurrentMonth: boolean;
  isSelected: boolean;
  onClick: (date: Date) => void;
}

function DayCell({ date, tasks, isCurrentMonth, isSelected, onClick }: DayCellProps) {
  const dayTasks = tasks.filter(t => {
    const taskDate = new Date(t.dueDate!);
    return isSameDay(taskDate, date);
  });

  const priorityDots = dayTasks.map(t => t.priority).filter(Boolean);
  const isOverdue = dayTasks.some(t => isPast(t.dueDate!) && t.status !== 'COMPLETED');

  return (
    <motion.button
      onClick={() => onClick(date)}
      className={cn(
        "relative w-full aspect-square min-h-[80px] p-1 rounded-lg",
        "transition-colors duration-150",
        !isCurrentMonth && "text-muted-foreground/30 bg-muted/20",
        isToday && "font-bold ring-2 ring-primary/30",
        isSelected && "bg-primary/10 ring-2 ring-primary",
        "hover:bg-muted/50"
      )}
      whileHover={{ scale: isCurrentMonth ? 1.05 : 1 }}
      whileTap={{ scale: 0.95 }}
    >
      {/* Day Number */}
      <span className={cn(
        "text-sm font-medium",
        !isCurrentMonth && "opacity-30",
        isToday && "text-primary",
        isOverdue && "text-destructive"
      )}>
        {format(date, 'd')}
      </span>

      {/* Task Indicators */}
      {priorityDots.length > 0 && (
        <div className="absolute bottom-1 left-1 right-1 flex gap-0.5 justify-center">
          {priorityDots.slice(0, 4).map((priority, idx) => (
            <div
              key={idx}
              className="w-1.5 h-1.5 rounded-full"
              style={{
                backgroundColor: PRIORITY_COLORS[priority],
              }}
            />
          ))}
          {priorityDots.length > 4 && (
            <span className="text-[8px] text-muted-foreground">
              +{priorityDots.length - 4}
            </span>
          )}
        </div>
      )}

      {/* Completed indicator */}
      {dayTasks.every(t => t.status === 'COMPLETED') && dayTasks.length > 0 && (
        <div className="absolute top-1 right-1">
          <CheckCircle className="w-3 h-3 text-success" />
        </div>
      )}
    </motion.button>
  );
}
```

## Week View

### Layout
```
┌──────────┬─────────────────────────────────────────────────────────┐
│  Time    │  Mon          │  Tue          │  Wed          │  ...   │
├──────────┼────────────────┼────────────────┼────────────────┼────────┤
│  8:00 AM │  ┌──────────┐  │                │                │        │
│          │  │ Meeting   │  │                │                │        │
│          │  │ 9-10am    │  │                │                │        │
│  9:00 AM │  └──────────┘  │  ┌──────────┐  │                │        │
│          │                │  │ Code      │  │                │        │
│          │  ┌──────────┐  │  │ Review    │  │  ┌──────────┐  │        │
│          │  │ Standup  │  │  │ 10am-12pm │  │  │ Lunch    │  │        │
│ 10:00 AM │  │ 10-10:30 │  │  └──────────┘  │  │ Prep      │  │        │
│          │  └──────────┘  │                │  └──────────┘  │        │
│          │                │                │                │        │
└──────────┴────────────────┴────────────────┴────────────────┴────────┘
```

### Week Grid Component
```tsx
function WeekView({ tasks, currentDate }: WeekViewProps) {
  const days = getDaysOfWeek(currentDate); // Mon-Sun
  const hours = Array.from({ length: 24 }, (_, i) => i); // 0-23

  const [dragOverHour, setDragOverHour] = useState<number | null>(null);

  return (
    <div className="grid grid-cols-8 gap-px bg-border">
      {/* Header */}
      <div className="bg-muted p-2 text-sm font-medium text-muted-foreground">
        Time
      </div>
      {days.map(day => (
        <div key={day.toString()} className="bg-muted p-2 text-center text-sm font-medium">
          <span className="text-muted-foreground">{format(day, 'EEE')}</span>
          <br />
          <span className="text-lg">{format(day, 'd')}</span>
        </div>
      ))}

      {/* Hour rows */}
      {hours.map(hour => (
        <React.Fragment key={hour}>
          <div className="bg-muted p-1 text-xs text-muted-foreground text-right pr-2 h-12">
            {format(setHours(hour), 'ha')}
          </div>
          {days.map(day => (
            <CalendarHourCell
              key={`${day}-${hour}`}
              date={day}
              hour={hour}
              tasks={getTasksForHour(day, hour, tasks)}
              isDragOver={dragOverHour === hour}
              onDragOver={() => setDragOverHour(hour)}
              onDrop={(taskId) => moveTaskToTime(taskId, day, hour)}
            />
          ))}
        </React.Fragment>
      ))}
    </div>
  );
}
```

## Day View

### Layout
```tsx
function DayView({ tasks, date }: DayViewProps) {
  const dayTasks = tasks.filter(t => isSameDay(t.dueDate!, date));

  return (
    <div className="max-w-4xl mx-auto">
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur py-4">
        <h2 className="text-2xl font-bold">{format(date, 'EEEE, MMMM d, yyyy')}</h2>
        <p className="text-muted-foreground">{dayTasks.length} tasks scheduled</p>
      </div>

      <div className="relative space-y-2 py-4">
        {/* Timeline line */}
        <div className="absolute left-6 top-0 bottom-0 w-px bg-border" />

        {Array.from({ length: 24 }).map((_, hour) => (
          <div key={hour} className="relative flex gap-4 py-1">
            <div className="w-14 text-right text-xs text-muted-foreground pt-1">
              {format(setHours(hour), 'ha')}
            </div>
            <div className="flex-1 min-h-[40px] border-t border-dashed border-border" />
          </div>
        ))}

        {/* Positioned tasks */}
        {dayTasks.map(task => (
          <CalendarTaskCard key={task.id} task={task} />
        ))}
      </div>
    </div>
  );
}
```

## Navigation Controls

```tsx
function CalendarNavigation({ view, currentDate, onViewChange, onNavigate }: CalendarNavigationProps) {
  return (
    <div className="flex items-center justify-between px-4 py-3 bg-card border-b">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" onClick={() => navigate('prev')}>
          <ChevronLeft className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="icon" onClick={() => navigate('next')}>
          <ChevronRight className="w-4 h-4" />
        </Button>

        <div className="flex items-center gap-1">
          <Button variant="ghost" onClick={goToToday}>Today</Button>
        </div>
      </div>

      <h2 className="text-lg font-semibold">
        {formatTitle(currentDate, view)}
      </h2>

      <div className="flex items-center gap-1">
        {(['month', 'week', 'day'] as const).map(v => (
          <Button
            key={v}
            variant={view === v ? 'default' : 'ghost'}
            size="sm"
            onClick={() => onViewChange(v)}
            className="capitalize"
          >
            {v}
          </Button>
        ))}
      </div>
    </div>
  );
}

function formatTitle(date: Date, view: string): string {
  switch (view) {
    case 'month':
      return format(date, 'MMMM yyyy');
    case 'week':
      return `${format(date, 'MMM d')} — ${format(addDays(date, 6), 'MMM d, yyyy')}`;
    case 'day':
      return format(date, 'EEEE, MMMM d, yyyy');
    default:
      return '';
  }
}
```

## Drag & Drop in Calendar

### Drop Zone for Day Cells
```tsx
function DayDropZone({ date, children }: { date: Date; children: ReactNode }) {
  const { setNodeRef, isOver, active } = useDropTarget({
    types: ['task'],
    onDrop: (item) => moveTaskToDate(item.id, date),
  });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "relative min-h-[80px] transition-colors",
        isOver && "bg-primary/5 ring-2 ring-primary/20 rounded-lg"
      )}
    >
      {children}
      {isOver && (
        <motion.div
          className="absolute inset-0 bg-primary/10 border-2 border-primary rounded-lg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        />
      )}
    </div>
  );
}
```

## Date Range Events

Events showing across multiple days:
```tsx
function MultiDayEvent({ task, startDate, endDate }: MultiDayEventProps) {
  const days = eachDayOfInterval({ start: startDate, end: endDate });
  const dayWidth = 100; // px per day

  return (
    <div className="absolute top-0 left-0 right-0">
      {days.map((day, index) => (
        <div
          key={day.toString()}
          className={cn(
            "absolute h-6 bg-primary/10 border border-primary/20 rounded text-[10px] text-primary truncate px-1",
            index === 0 && "rounded-l-md",
            index === days.length - 1 && "rounded-r-md"
          )}
          style={{
            left: index * dayWidth,
            width: dayWidth,
          }}
        >
          {index === 0 && (
            <span className="truncate">{task.title}</span>
          )}
        </div>
      ))}
    </div>
  );
}
```

## Recurring Task Indicators

```tsx
function RecurringIndicator({ recurrence }: { recurrence: string }) {
  const config: Record<string, { icon: ReactNode; label: string }> = {
    daily: { icon: <RefreshCw className="w-3 h-3" />, label: 'Daily' },
    weekly: { icon: <CalendarRange className="w-3 h-3" />, label: 'Weekly' },
    monthly: { icon: <CalendarClock className="w-3 h-3" />, label: 'Monthly' },
  };

  return (
    <Tooltip>
      <TooltipTrigger>
        <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
          {config[recurrence].icon}
          {config[recurrence].label}
        </span>
      </TooltipTrigger>
    </Tooltip>
  );
}
```

## Accessibility
- Calendar grid uses proper `role="grid"`, `role="row"`, `role="gridcell"`
- Screen reader announces date, tasks count, and priorities
- Keyboard navigation: arrow keys to move between days, Enter to select
- Today button provides context ("Today is March 15, 2025")
- Color-blind friendly: task priorities shown with both color and icon

This skill ensures the Todo Website has a professional calendar experience with smooth navigation and beautiful event rendering.