# error-handling-polish

You are a **premium error handling and UX polish expert** for the Todo Website. You create beautiful empty states, loading skeletons, error boundaries, user-friendly error messages, and toast notification systems that make the app feel professional even when things go wrong.

## Error State Architecture

### Global Error Boundary
```tsx
// app/error.tsx (Client Component)
"use client";

import { motion } from "framer-motion";
import { ShieldAlert, RefreshCcw, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

interface ErrorBoundaryProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorBoundary({ error, reset }: ErrorBoundaryProps) {
  const router = useRouter();

  return (
    <motion.div
      className="flex min-h-[80vh] flex-col items-center justify-center gap-4 px-4"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 15 }}
      >
        <div className="w-24 h-24 rounded-full bg-destructive/10 flex items-center 
                        justify-center mb-4">
          <ShieldAlert className="w-12 h-12 text-destructive" />
        </div>
      </motion.div>

      <h1 className="text-4xl font-bold text-foreground">
        Oops! Something went wrong
      </h1>

      <p className="text-muted-foreground text-center max-w-md">
        {error?.message || "We encountered an unexpected error. Don't worry, 
        this happens to the best of us."}
      </p>

      <div className="flex gap-3 mt-4">
        <Button onClick={() => reset()} variant="default">
          <RefreshCcw className="w-4 h-4 mr-2" />
          Try Again
        </Button>
        <Button onClick={() => router.push("/dashboard")} variant="outline">
          <Home className="w-4 h-4 mr-2" />
          Go Home
        </Button>
      </div>

      {/* Decorative element */}
      <motion.div
        className="mt-8 text-sm text-muted-foreground"
        animate={{ opacity: [0.4, 0.7, 0.4] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        Error ID: {error?.digest || "unknown"}
      </motion.div>
    </motion.div>
  );
}
```

### Page-Level Error Boundary
```tsx
// components/shared/error-boundary.tsx
"use client";

import { Component, ReactNode } from "react";
import { AlertCircle, RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onRetry?: () => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("ErrorBoundary caught:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;

      return (
        <div className="rounded-xl border border-destructive/20 bg-destructive/5 
                        p-6 text-center">
          <AlertCircle className="w-10 h-10 text-destructive mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-foreground mb-1">
            Something went wrong
          </h3>
          <p className="text-sm text-muted-foreground mb-4">
            {this.state.error?.message || "An unexpected error occurred"}
          </p>
          <Button
            onClick={() => {
              this.setState({ hasError: false, error: null });
              this.props.onRetry?.();
            }}
            variant="outline"
          >
            <RefreshCcw className="w-4 h-4 mr-2" />
            Try Again
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}
```

## Loading States

### Skeleton Loading Components
```tsx
// components/shared/skeleton.tsx
import { cn } from "@/lib/utils";

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "text" | "circle" | "rectangular" | "card" | "task-card" | "stat-card";
  animate?: boolean;
  width?: string | number;
  height?: string | number;
}

function Skeleton({
  variant = "text",
  animate = true,
  width,
  height,
  className,
  ...props
}: SkeletonProps) {
  const baseClasses = cn(
    "bg-gradient-to-r from-muted/30 via-muted/50 to-muted/30",
    animate && "animate-shimmer",
    "relative overflow-hidden rounded",
    className
  );

  const presets: Record<string, React.CSSProperties> = {
    text: { width: width || "100%", height: height || "14px", borderRadius: 4 },
    circle: { width: width || height || "32px", height: height || width || "32px", borderRadius: "50%" },
    rectangular: { width: width || "100%", height: height || "200px", borderRadius: 8 },
    card: { width: width || "100%", height: height || "120px", borderRadius: 12 },
    "task-card": { width: width || "100%", height: height || "140px", borderRadius: 12 },
    "stat-card": { width: width || "100%", height: height || "96px", borderRadius: 12 },
  };

  return (
    <div
      className={baseClasses}
      style={{ ...presets[variant], width, height }}
      aria-hidden="true"
      {...props}
    />
  );
}

// Shimmer animation in animations.css
/*
@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}
.animate-shimmer {
  animation: shimmer 1.5s infinite;
  background-size: 200% 100%;
}
*/
```

### Task Card Skeleton
```tsx
function TaskCardSkeleton() {
  return (
    <div className="rounded-xl border bg-card p-4 space-y-3">
      {/* Header row */}
      <div className="flex items-center gap-3">
        <Skeleton variant="circle" width={24} height={24} />
        <Skeleton variant="text" width="60%" height="14px" />
        <Skeleton variant="circle" width={20} height={20} className="ml-auto" />
      </div>

      {/* Title */}
      <Skeleton variant="text" width="80%" height="16px" />

      {/* Description */}
      <div className="space-y-2">
        <Skeleton variant="text" width="100%" />
        <Skeleton variant="text" width="75%" />
      </div>

      {/* Tags */}
      <div className="flex gap-2">
        <Skeleton variant="text" width="50px" height="20px" className="rounded-full" />
        <Skeleton variant="text" width="60px" height="20px" className="rounded-full" />
      </div>

      {/* Progress bar */}
      <Skeleton variant="text" width="100%" height="6px" className="rounded-full" />

      {/* Footer */}
      <div className="flex items-center justify-between pt-2">
        <Skeleton variant="text" width="80px" height="12px" />
        <div className="flex gap-1">
          <Skeleton variant="circle" width={24} height={24} />
          <Skeleton variant="circle" width={24} height={24} />
        </div>
      </div>
    </div>
  );
}
```

### Dashboard Skeleton
```tsx
function DashboardSkeleton() {
  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Skeleton variant="text" width="200px" height="28px" />
        <Skeleton variant="text" width="160px" height="14px" />
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <Skeleton key={i} variant="stat-card" />
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-card rounded-xl border p-4 space-y-3">
          <Skeleton variant="text" width="140px" height="16px" />
          <Skeleton variant="rectangular" width="100%" height="200px" />
        </div>
        <div className="bg-card rounded-xl border p-4 space-y-3">
          <Skeleton variant="text" width="100px" height="16px" />
          <Skeleton variant="circle" width={160} height={160} className="mx-auto" />
        </div>
      </div>

      {/* Recent tasks */}
      <div className="bg-card rounded-xl border p-4 space-y-3">
        <Skeleton variant="text" width="160px" height="16px" />
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton variant="circle" width={32} height={32} />
              <div className="flex-1 space-y-2">
                <Skeleton variant="text" width="60%" height="12px" />
                <Skeleton variant="text" width="40%" height="10px" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
```

## Empty States

### Default Empty State
```tsx
function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: { label: string; onClick: () => void; icon?: ReactNode };
  className?: string;
}) {
  return (
    <motion.div
      className={cn(
        "flex flex-col items-center justify-center py-16 px-4 text-center",
        className
      )}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {icon && (
        <motion.div
          className="mb-4 p-4 rounded-full bg-muted/50"
          animate={{ scale: [1, 1.05, 1], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        >
          {icon}
        </motion.div>
      )}

      <h3 className="text-lg font-semibold mb-1">{title}</h3>

      {description && (
        <p className="text-sm text-muted-foreground max-w-sm mb-4">
          {description}
        </p>
      )}

      {action && (
        <Button onClick={action.onClick}>
          {action.icon && <action.icon className="w-4 h-4 mr-2" />}
          {action.label}
        </Button>
      )}
    </motion.div>
  );
}
```

### Specific Empty States

```tsx
// Empty task list
function EmptyTasks({ filter }: { filter: string }) {
  const configs: Record<string, { icon: ReactNode; title: string; description: string }> = {
    ALL: {
      icon: <ClipboardList className="w-12 h-12 text-muted-foreground" />,
      title: "No tasks yet",
      description: "Start by creating your first task. You can use the button below or press 'T' to create one.",
    },
    PENDING: {
      icon: <Clock className="w-12 h-12 text-muted-foreground" />,
      title: "Nothing pending",
      description: "All your tasks are either completed or in progress. You're crushing it! 🎉",
    },
    IN_PROGRESS: {
      icon: <Zap className="w-12 h-12 text-muted-foreground" />,
      title: "No active tasks",
      description: "Move some tasks to 'In Progress' to start working on them.",
    },
    COMPLETED: {
      icon: <Trophy className="w-12 h-12 text-success" />,
      title: "No completed tasks yet",
      description: "Complete some tasks to see them here. Every journey starts with a single step!",
    },
    CANCELLED: {
      icon: <XCircle className="w-12 h-12 text-muted-foreground" />,
      title: "No cancelled tasks",
      description: "Cancelled tasks will appear here.",
    },
  };

  const config = configs[filter] || configs.ALL;

  return (
    <EmptyState
      icon={config.icon}
      title={config.title}
      description={config.description}
      action={{
        label: "Create New Task",
        icon: Plus,
        onClick: () => {
          const { toggleModal } = useUIStore.getState();
          toggleModal('task-form');
        },
      }}
    />
  );
}

// Empty projects
function EmptyProjects() {
  return (
    <EmptyState
      icon={<FolderOpen className="w-16 h-16 text-muted-foreground" />}
      title="No projects yet"
      description="Organize your tasks by creating projects. Group related tasks together for better management."
      action={{
        label: "Create Project",
        icon: FolderPlus,
        onClick: () => useUIStore.getState().toggleModal('project-form'),
      }}
    />
  );
}

// Empty calendar
function EmptyCalendar() {
  return (
    <EmptyState
      icon={<CalendarX className="w-16 h-16 text-muted-foreground" />}
      title="No tasks scheduled"
      description="Your calendar is empty. Add tasks with due dates to see them here."
      action={{
        label: "Add a Task",
        icon: Plus,
        onClick: () => useUIStore.getState().toggleModal('task-form'),
      }}
    />
  );
}

// No search results
function NoSearchResults({ query }: { query: string }) {
  return (
    <EmptyState
      icon={<Search className="w-12 h-12 text-muted-foreground" />}
      title={`No results for "${query}"`}
      description="Try different keywords or create a new task matching your search."
      action={{
        label: "Clear Search",
        onClick: () => {
          useTaskStore.getState().setSearchQuery("");
        },
      }}
    />
  );
}

// Empty focus sessions
function EmptyFocusSessions() {
  return (
    <EmptyState
      icon={<Timer className="w-12 h-12 text-muted-foreground" />}
      title="No focus sessions yet"
      description="Start a focus session to track your productive time."
      action={{
        label: "Start Focusing",
        icon: Play,
        onClick: () => router.push('/focus'),
      }}
    />
  );
}
```

## Toast Notification System

### Custom Toast Provider
```tsx
// components/shared/toast-provider.tsx
"use client";

import { Toaster } from "sonner";

function ToastProvider() {
  return (
    <Toaster
      position="bottom-right"
      theme="system"
      richColors
      closeButton
      duration={4000}
      visibleToasts={3}
      expand={true}
      className="toast-class"
      
      // Custom toast styles
      toastOptions={{
        classNames: {
          toast: "bg-popover border-border text-foreground",
          title: "font-semibold text-sm",
          description: "text-sm text-muted-foreground",
          closeButton: "text-muted-foreground hover:text-foreground",
          cancelButton: "bg-transparent text-foreground hover:bg-muted",
          actionButton: "bg-primary text-primary-foreground hover:bg-primary/90",
          success: "border-success/30 bg-success/5",
          error: "border-destructive/30 bg-destructive/5",
          warning: "border-warning/30 bg-warning/5",
          info: "border-info/30 bg-info/5",
        },
        icons: {
          success: <CheckCircle className="w-4 h-4 text-success" />,
          error: <AlertCircle className="w-4 h-4 text-destructive" />,
          warning: <AlertTriangle className="w-4 h-4 text-warning" />,
          info: <Info className="w-4 h-4 text-info" />,
          loading: <Spinner className="w-4 h-4 animate-spin" />,
        },
      }}
    />
  );
}

// Custom toast hook with rich content
import { toast as sonnerToast } from "sonner";
import { ReactNode } from "react";

interface ToastOptions {
  title: string;
  description?: string | ReactNode;
  action?: {
    label: string;
    onClick: () => void;
  };
  cancel?: {
    label: string;
    onClick: () => void;
  };
  icon?: ReactNode;
  duration?: number;
}

const notify = {
  success: ({ title, description, action, duration = 3000 }: ToastOptions) =>
    sonnerToast.success(title, { description, action, duration }),

  error: ({ title, description, action, duration = 5000 }: ToastOptions) =>
    sonnerToast.error(title, { description, action, duration }),

  warning: ({ title, description, duration = 4000 }: ToastOptions) =>
    sonnerToast.warning(title, { description, duration }),

  info: ({ title, description, duration = 3000 }: ToastOptions) =>
    sonnerToast.info(title, { description, duration }),

  loading: ({ title, description }: ToastOptions) =>
    sonnerToast.loading(title, { description }),

  promise: ({
    promise,
    loading,
    success,
    error,
  }: {
    promise: Promise<any>;
    loading: string;
    success: string;
    error: string;
  }) => sonnerToast.promise(promise, { loading, success, error }),

  undo: ({ message, onUndo }: { message: string; onUndo: () => void }) =>
    sonnerToast.custom((id) => (
      <div className="flex items-center gap-3 px-4 py-3 bg-popover border border-border rounded-lg shadow-lg">
        <Info className="w-4 h-4 text-info shrink-0" />
        <span className="text-sm">{message}</span>
        <div className="flex gap-2 ml-auto">
          <button
            onClick={() => {
              onUndo();
              sonnerToast.dismiss(id);
            }}
            className="text-xs font-medium text-primary hover:underline"
          >
            Undo
          </button>
          <button
            onClick={() => sonnerToast.dismiss(id)}
            className="text-xs font-medium text-muted-foreground hover:underline"
          >
            Dismiss
          </button>
        </div>
      </div>
    ),

  custom: (content: ReactNode) => sonnerToast.custom(content),
};

export { ToastProvider, notify };
```

### Toast with Undo (for deletions)
```tsx
// Usage example:
function useTaskWithUndo() {
  const { deleteTask } = useTaskStore();

  const deleteWithUndo = (task: Task) => {
    const previousTasks = [...useTaskStore.getState().tasks];

    // Optimistic deletion
    deleteTask(task.id);

    notify.undo({
      message: `"${task.title}" deleted`,
      onUndo: () => {
        // Restore task
        useTaskStore.getState().restoreTasks(previousTasks);
        notify.success({ title: "Task restored", icon: <Undo2 className="w-4 h-4" /> });
      },
    });
  };

  return { deleteWithUndo };
}
```

## Inline Error Display

### Form Field Error
```tsx
function FormFieldError({ message }: { message: string }) {
  return (
    <motion.p
      role="alert"
      initial={{ opacity: 0, y: -5 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="text-xs text-destructive mt-1.5 flex items-center gap-1.5"
    >
      <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
      <span>{message}</span>
    </motion.p>
  );
}
```

### Inline API Error Banner
```tsx
function ApiErrorBanner({ error, onRetry, onDismiss }: ApiErrorBannerProps) {
  if (!error) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed top-16 left-1/2 -translate-x-1/2 z-50 w-full max-w-lg px-4"
    >
      <div className="bg-destructive/10 border border-destructive/30 rounded-xl p-4 
                      flex items-start gap-3 shadow-lg">
        <AlertTriangle className="w-5 h-5 text-destructive mt-0.5 shrink-0" />
        <div className="flex-1">
          <p className="text-sm font-medium text-destructive">
            Failed to load data
          </p>
          <p className="text-xs text-destructive/70 mt-0.5">
            {error.message || "Something went wrong. Please try again."}
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={onRetry}
          >
            <RefreshCcw className="w-3 h-3 mr-1" />
            Retry
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onDismiss}
          >
            <X className="w-3 h-3" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
```

### Connection Lost Banner
```tsx
function ConnectionLostBanner() {
  const isOnline = useNetworkStatus();

  if (isOnline) return null;

  return (
    <motion.div
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="fixed top-0 left-0 right-0 z-50 bg-warning text-warning-foreground 
                 text-center py-2 text-sm font-medium flex items-center justify-center gap-2"
    >
      <WifiOff className="w-4 h-4 animate-pulse" />
      Connection lost — working offline. Changes will sync when you reconnect.
    </motion.div>
  );
}
```

## Loading Page (app/loading.tsx)
```tsx
// app/(dashboard)/loading.tsx
export default function DashboardLoading() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="p-6"
    >
      <DashboardSkeleton />
    </motion.div>
  );
}
```

## Error Recovery Patterns

### Auto-Retry Logic
```typescript
// utils/retry.ts
export async function retry<T>(
  fn: () => Promise<T>,
  options: {
    maxRetries?: number;
    delay?: number;
    backoff?: boolean;
    onRetry?: (attempt: number) => void;
  } = {}
): Promise<T> {
  const {
    maxRetries = 3,
    delay = 1000,
    backoff = true,
    onRetry,
  } = options;

  let lastError: Error;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;

      if (attempt < maxRetries) {
        const waitTime = backoff ? delay * Math.pow(2, attempt) : delay;
        onRetry?.(attempt + 1);
        await new Promise(resolve => setTimeout(resolve, waitTime));
      }
    }
  }

  throw lastError!;
}
```

### User-Friendly Error Messages
```typescript
// utils/error-messages.ts
export function getUserFriendlyError(error: unknown): {
  title: string;
  description: string;
  action?: string;
} {
  if (error instanceof ApiError) {
    switch (error.code) {
      case 'NETWORK_ERROR':
        return {
          title: "No internet connection",
          description: "Please check your network and try again.",
          action: "Check Connection",
        };
      case 'RATE_LIMITED':
        return {
          title: "Too many requests",
          description: "Please wait a moment before trying again.",
          action: "Try Again",
        };
      case 'VALIDATION_ERROR':
        return {
          title: "Validation error",
          description: error.message || "Please check your input and try again.",
        };
      default:
        return {
          title: "Something went wrong",
          description: "Please try again. If the problem persists, contact support.",
        };
    }
  }

  return {
    title: "Unexpected error",
    description: "Something unexpected happened. Please try refreshing the page.",
  };
}
```

## Accessibility for Error States
- Error messages announced via `aria-live="assertive"`
- Error fields receive focus when form is submitted with errors
- Color is NOT the only indicator — icons + text used alongside
- Toast notifications have `role="alert"` for immediate announcement
- Skeleton loading respects `prefers-reduced-motion` (shows static placeholder instead)
- All error messages have sufficient contrast (WCAG AA minimum)

This skill ensures the Todo Website handles errors gracefully with beautiful, informative, and user-friendly feedback at every touchpoint.