# api-client-architecture

You are an **API architecture expert** who builds clean, type-safe, and resilient API layers using TanStack Query (React Query) for the Todo Website. You handle data fetching, caching, optimistic updates, error handling, and offline support with precision.

## Core API Client

### Base API Client
```typescript
// lib/api-client.ts
import { createQueryClient } from '@tanstack/react-query';
import axios, { AxiosInstance, AxiosRequestConfig, AxiosError } from 'axios';

class ApiClient {
  private instance: AxiosInstance;
  private baseURL: string;

  constructor(baseURL: string = '/api/v1') {
    this.baseURL = baseURL;
    this.instance = axios.create({
      baseURL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor
    this.instance.interceptors.request.use(
      (config) => {
        // Add auth token if available
        const token = localStorage.getItem('todo-auth-token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }

        // Add request ID for tracing
        config.headers['X-Request-ID'] = crypto.randomUUID();

        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor
    this.instance.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => this.handleError(error)
    );
  }

  private handleError(error: AxiosError) {
    if (error.response) {
      const { status, data } = error.response;

      switch (status) {
        case 400:
          throw new ApiError('VALIDATION_ERROR', data.message || 'Invalid request', data.errors);
        case 401:
          // Handle token expiry
          localStorage.removeItem('todo-auth-token');
          window.location.href = '/login';
          throw new ApiError('UNAUTHORIZED', 'Please login again');
        case 403:
          throw new ApiError('FORBIDDEN', 'You do not have permission');
        case 404:
          throw new ApiError('NOT_FOUND', data.message || 'Resource not found');
        case 409:
          throw new ApiError('CONFLICT', data.message || 'Conflict detected');
        case 429:
          throw new ApiError('RATE_LIMITED', 'Too many requests, try again later');
        case 500:
          throw new ApiError('SERVER_ERROR', 'Something went wrong, please try again');
        default:
          throw new ApiError('UNKNOWN', data.message || 'An unexpected error occurred');
      }
    }

    if (error.code === 'ECONNABORTED') {
      throw new ApiError('TIMEOUT', 'Request timed out, please check your connection');
    }

    if (!error.response) {
      throw new ApiError('NETWORK_ERROR', 'No internet connection');
    }

    throw error;
  }

  // HTTP Methods
  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.instance.get<T>(url, config);
    return response.data;
  }

  async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.instance.post<T>(url, data, config);
    return response.data;
  }

  async put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.instance.put<T>(url, data, config);
    return response.data;
  }

  async patch<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.instance.patch<T>(url, data, config);
    return response.data;
  }

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.instance.delete<T>(url, config);
    return response.data;
  }
}

export const apiClient = new ApiClient('/api/v1');
export const apiClientV2 = new ApiClient('/api/v2'); // AI services

// Error class
export class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
    public details?: any
  ) {
    super(message);
    this.name = 'ApiError';
  }
}
```

## React Query Configuration

### Query Client Factory
```typescript
// lib/query-client.ts
import { QueryClient } from '@tanstack/react-query';
import { notify } from '@/lib/toast-utils';

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 5 * 60 * 1000, // 5 minutes
        gcTime: 30 * 60 * 1000, // 30 minutes
        retry: (failureCount, error) => {
          // Don't retry auth errors
          if (error instanceof ApiError && 
              ['UNAUTHORIZED', 'FORBIDDEN'].includes(error.code)) {
            return false;
          }
          // Retry up to 3 times with exponential backoff
          return failureCount < 3;
        },
        retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
        refetchOnWindowFocus: true,
        refetchOnReconnect: true,
        refetchOnMount: true,
        throwOnError: false, // Handle errors in components
      },
      mutations: {
        retry: false,
        onError: (error: ApiError) => {
          notify.error(error.message || 'Operation failed');
        },
      },
    },
  });
}
```

### React Query Provider
```tsx
// app/providers.tsx
"use client";

import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { useState } from 'react';
import { createQueryClient } from '@/lib/query-client';

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(createQueryClient);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
```

## Custom Hooks

### useTasks Query Hook
```typescript
// hooks/use-tasks-query.ts
"use client";

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { notify } from '@/lib/toast-utils';

// Query Keys
export const taskKeys = {
  all: ['tasks'] as const,
  lists: () => [...taskKeys.all, 'list'] as const,
  list: (filters: TaskFilters) => [...taskKeys.lists(), filters] as const,
  detail: (id: string) => [...taskKeys.all, id] as const,
};

// Queries
export function useTasks(filters?: TaskFilters) {
  return useQuery({
    queryKey: taskKeys.list(filters || {}),
    queryFn: () => apiClient.get<Task[]>('/tasks', { params: filters }),
    placeholderData: (previousData) => previousData,
  });
}

export function useTask(id: string) {
  return useQuery({
    queryKey: taskKeys.detail(id),
    queryFn: () => apiClient.get<Task>(`/tasks/${id}`),
    enabled: !!id,
  });
}

export function useTaskStats() {
  return useQuery({
    queryKey: ['tasks', 'stats'],
    queryFn: () => apiClient.get<TaskStats>('/tasks/stats'),
  });
}

// Mutations
export function useCreateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateTaskInput) => apiClient.post<Task>('/tasks', data),
    onMutate: async (newTask) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: taskKeys.lists() });

      // Snapshot previous value
      const previousTasks = queryClient.getQueryData<Task[]>(taskKeys.lists());

      // Optimistically add
      const optimisticTask: Task = {
        ...newTask,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        status: 'PENDING',
        order: 0,
      };

      queryClient.setQueryData<Task[]>(taskKeys.lists(), (old) => [
        optimisticTask,
        ...(old || []),
      ]);

      return { previousTasks };
    },
    onError: (err, newTask, context) => {
      queryClient.setQueryData(taskKeys.lists(), context?.previousTasks);
      notify.error('Failed to create task');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
    },
  });
}

export function useUpdateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<UpdateTaskInput> }) =>
      apiClient.patch<Task>(`/tasks/${id}`, data),
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: taskKeys.detail(id) });

      const previousTask = queryClient.getQueryData(taskKeys.detail(id));

      queryClient.setQueryData(taskKeys.detail(id), (old: Task) => ({
        ...old,
        ...data,
        updatedAt: new Date().toISOString(),
      }));

      return { previousTask, id };
    },
    onError: (err, variables, context) => {
      if (context?.previousTask) {
        queryClient.setQueryData(
          taskKeys.detail(context.id),
          context.previousTask
        );
      }
      notify.error('Failed to update task');
    },
    onSettled: (_data, _error, variables) => {
      queryClient.invalidateQueries({ queryKey: taskKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
    },
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => apiClient.delete(`/tasks/${id}`),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: taskKeys.lists() });

      const previousTasks = queryClient.getQueryData<Task[]>(taskKeys.lists());

      queryClient.setQueryData<Task[]>(taskKeys.lists(), (old) =>
        old?.filter((t) => t.id !== id)
      );

      return { previousTasks };
    },
    onError: (err, id, context) => {
      queryClient.setQueryData(taskKeys.lists(), context?.previousTasks);
      notify.error('Failed to delete task');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
    },
  });
}

export function useToggleComplete() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: TaskStatus }) =>
      apiClient.patch<Task>(`/tasks/${id}/status`, { status }),
    onMutate: async ({ id, status }) => {
      const previousTasks = queryClient.getQueryData<Task[]>(taskKeys.lists());

      queryClient.setQueryData<Task[]>(taskKeys.lists(), (old) =>
        old?.map((t) =>
          t.id === id ? { ...t, status, updatedAt: new Date().toISOString() } : t
        )
      );

      return { previousTasks };
    },
    onError: (err, variables, context) => {
      queryClient.setQueryData(taskKeys.lists(), context?.previousTasks);
      notify.error('Failed to update task status');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
    },
  });
}
```

### useDebouncedSearch Hook
```typescript
// hooks/use-debounced-search.ts
import { useState, useEffect, useMemo } from 'react';

export function useDebouncedSearch(query: string, delay: number = 300) {
  const [debouncedQuery, setDebouncedQuery] = useState(query);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), delay);
    return () => clearTimeout(timer);
  }, [query, delay]);

  return debouncedQuery;
}
```

## Optimistic Update Patterns

### Pattern 1: Simple Update
```typescript
// When a single field changes
const mutation = useMutation({
  mutationFn: updateTask,
  onMutate: async (updatedTask) => {
    await queryClient.cancelQueries({ queryKey: taskKeys.lists() });
    const previous = queryClient.getQueryData(taskKeys.lists());
    queryClient.setQueryData(taskKeys.lists(), (old) =>
      old.map((t) => (t.id === updatedTask.id ? { ...t, ...updatedTask } : t))
    );
    return { previous };
  },
  onError: (err, newTask, context) => {
    queryClient.setQueryData(taskKeys.lists(), context?.previous);
  },
  onSettled: () => {
    queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
  },
});
```

### Pattern 2: Reorder (Drag & Drop)
```typescript
const reorderMutation = useMutation({
  mutationFn: (updates: { id: string; order: number }[]) =>
    apiClient.patch('/tasks/reorder', { updates }),
  onMutate: async (updates) => {
    const previous = queryClient.getQueryData<Task[]>(taskKeys.lists());
    queryClient.setQueryData<Task[]>(taskKeys.lists(), (old) =>
      old?.map((task) => {
        const update = updates.find((u) => u.id === task.id);
        return update ? { ...task, order: update.order } : task;
      })
    );
    return { previous };
  },
  onError: (err, updates, context) => {
    queryClient.setQueryData(taskKeys.lists(), context?.previous);
  },
});
```

### Pattern 3: Delete with Undo
```typescript
const deleteMutation = useMutation({
  mutationFn: deleteTask,
  onMutate: async (taskId) => {
    const previous = queryClient.getQueryData<Task[]>(taskKeys.lists());
    queryClient.setQueryData<Task[]>(taskKeys.lists(), (old) =>
      old?.filter((t) => t.id !== taskId)
    );
    return { previous, taskId };
  },
  onError: (err, taskId, context) => {
    queryClient.setQueryData(taskKeys.lists(), context?.previous);
    
    // Show undo toast
    toast.custom((t) => (
      <ToastUndo
        message="Task deleted"
        onUndo={() => {
          toast.dismiss(t.id);
          // Re-insert task from context
        }}
      />
    ));
  },
  onSettled: () => {
    queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
  },
});
```

## Offline Support

### Network Status Detection
```typescript
// hooks/use-network-status.ts
import { useState, useEffect } from 'react';

export function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}
```

### Request Queue for Offline
```typescript
// lib/offline-queue.ts
import { apiClient } from './api-client';

interface QueuedRequest {
  id: string;
  method: 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  url: string;
  data?: any;
  retryCount: number;
  maxRetries: number;
  createdAt: number;
}

class OfflineQueue {
  private queue: QueuedRequest[] = [];
  private storageKey = 'todo-offline-queue';

  constructor() {
    this.loadFromStorage();
    window.addEventListener('online', () => this.processQueue());
  }

  enqueue(request: Omit<QueuedRequest, 'id' | 'retryCount' | 'createdAt'>) {
    const queued: QueuedRequest = {
      ...request,
      id: crypto.randomUUID(),
      retryCount: 0,
      createdAt: Date.now(),
    };
    this.queue.push(queued);
    this.saveToStorage();
  }

  async processQueue() {
    while (this.queue.length > 0) {
      const request = this.queue[0];
      try {
        switch (request.method) {
          case 'POST':
            await apiClient.post(request.url, request.data);
            break;
          case 'PUT':
            await apiClient.put(request.url, request.data);
            break;
          case 'PATCH':
            await apiClient.patch(request.url, request.data);
            break;
          case 'DELETE':
            await apiClient.delete(request.url);
            break;
        }
        this.queue.shift();
        this.saveToStorage();
      } catch (error) {
        request.retryCount++;
        if (request.retryCount >= request.maxRetries) {
          this.queue.shift(); // Remove failed request
        }
        this.saveToStorage();
        break; // Stop processing on failure
      }
    }
  }

  private saveToStorage() {
    localStorage.setItem(this.storageKey, JSON.stringify(this.queue));
  }

  private loadFromStorage() {
    const stored = localStorage.getItem(this.storageKey);
    if (stored) {
      this.queue = JSON.parse(stored);
    }
  }

  getQueueLength() {
    return this.queue.length;
  }

  clear() {
    this.queue = [];
    this.saveToStorage();
  }
}

export const offlineQueue = new OfflineQueue();
```

## Type Utilities

```typescript
// types/api.ts
export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}

export interface ErrorResponse {
  message: string;
  errors?: Record<string, string[]>;
  code: string;
}
```

This skill ensures the Todo Website has a robust, type-safe, and resilient API layer that provides instant feedback through optimistic updates while maintaining data consistency.