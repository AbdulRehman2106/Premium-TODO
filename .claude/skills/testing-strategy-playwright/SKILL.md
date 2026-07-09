# testing-strategy-playwright

You are a **testing strategy expert** who builds comprehensive test suites for the Todo Website covering unit tests, integration tests, and end-to-end tests using Playwright, Jest, and Vitest. You ensure high code coverage and bulletproof reliability.

## Testing Pyramid

```
                    /  E2E Tests  \       ~5%
                   / Playwright    \
                  /                 \
                 / Integration       \    ~20%
                / Jest / Vitest       \
               /                       \
              / Unit Tests              \  ~75%
             / Jest / Vitest              \
            /________________________________\
```

## Test File Convention

### Co-location Strategy
```
components/
├── TaskCard.tsx
├── TaskCard.test.tsx        ← Component test (co-located)
├── TaskForm.tsx
├── TaskForm.test.tsx
├── TaskCard.stories.tsx     ← Optional Storybook
└── TaskCard.test.utils.ts   ← Test utilities for component

hooks/
├── use-tasks.ts
├── use-tasks.test.ts        ← Hook test

lib/
├── api-client.ts
├── api-client.test.ts       ← Unit test
├── utils.ts
└── utils.test.ts

__tests__/                     ← Integration/E2E tests (mirror structure)
├── e2e/
│   ├── task-crud.spec.ts
│   ├── drag-drop.spec.ts
│   └── kanban-flow.spec.ts
├── integration/
│   ├── api/
│   │   ├── tasks.api.test.ts
│   │   └── projects.api.test.ts
│   └── components/
│       ├── task-form.integration.test.ts
│       └── kanban.integration.test.ts
```

## Unit Testing (Jest + Vitest)

### Testing Library Setup
```typescript
// jest.config.ts
import type { Config } from 'jest';

const config: Config = {
  testEnvironment: 'jsdom',
  setupFilesAfterSetup: ['<rootDir>/jest.setup.ts'],
  transform: {
    '^.+\\.(ts|tsx)$': ['@swc/jest', {
      jsc: {
        transform: {
          react: { runtime: 'automatic' },
        },
      },
    }],
  },
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@/components/(.*)$': '<rootDir>/src/components/$1',
    '^@/store/(.*)$': '<rootDir>/src/store/$1',
    '^@/lib/(.*)$': '<rootDir>/src/lib/$1',
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
    '\\.(gif|ttf|eot|svg|png)$': '<rootDir>/__mocks__/fileMock.js',
  },
  testPathIgnorePatterns: ['node_modules', 'dist', '.next'],
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
    '!src/app/**',        // Next.js pages tested via E2E
    '!src/**/index.ts',   // Re-export files
  ],
  coverageThresholds: {
    branches: 80,
    functions: 85,
    lines: 85,
    statements: 85,
  },
};

export default config;
```

### Test Setup File
```typescript
// jest.setup.ts
import '@testing-library/jest-dom';
import { server } from './__mocks__/server';

// Establish API mocking before all tests
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));

// Reset any request handlers that were added during tests
afterEach(() => server.resetHandlers());

// Clean up after tests
afterAll(() => server.close());
```

### Mock Service Worker (MSW) Setup
```typescript
// __mocks__/server.ts
import { setupServer } from 'msw/node';
import { rest } from 'msw';

// Mock handlers
const handlers = [
  rest.get('/api/v1/tasks', (req, res, ctx) => {
    return res(
      ctx.json({
        success: true,
        data: mockTasks,
      })
    );
  }),
  rest.post('/api/v1/tasks', (req, res, ctx) => {
    return res(
      ctx.status(201),
      ctx.json({
        success: true,
        data: mockTask,
      })
    );
  }),
  rest.get('/api/v1/tasks/:id', (req, res, ctx) => {
    const { id } = req.params;
    const task = mockTasks.find(t => t.id === id);
    if (!task) return res(ctx.status(404));
    return res(ctx.json({ success: true, data: task }));
  }),
];

export const server = setupServer(...handlers);
```

### Component Test: TaskCard
```tsx
// components/todo/task-card.test.tsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { TaskCard } from './task-card';
import { Task } from '@/types/task';
import '@testing-library/jest-dom';

// Test data
const mockTask: Task = {
  id: 'task-1',
  title: 'Review PR #142',
  description: 'Check for accessibility issues',
  status: 'PENDING',
  priority: 'HIGH',
  dueDate: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
  tags: ['code-review', 'urgent'],
  subtasks: [
    { id: 'sub-1', title: 'Check CSS', done: true },
    { id: 'sub-2', title: 'Check ARIA', done: false },
    { id: 'sub-3', title: 'Test keyboard nav', done: false },
  ],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

describe('TaskCard', () => {
  describe('Rendering', () => {
    it('renders task title', () => {
      render(<TaskCard task={mockTask} />);
      expect(screen.getByText('Review PR #142')).toBeInTheDocument();
    });

    it('renders priority badge', () => {
      render(<TaskCard task={mockTask} />);
      expect(screen.getByText('High')).toBeInTheDocument();
    });

    it('renders subtask progress', () => {
      render(<TaskCard task={mockTask} />);
      expect(screen.getByText('1/3')).toBeInTheDocument();
    });

    it('renders due date', () => {
      render(<TaskCard task={mockTask} />);
      expect(screen.getByText(/Tomorrow/)).toBeInTheDocument();
    });

    it('renders tags', () => {
      render(<TaskCard task={mockTask} />);
      expect(screen.getByText('code-review')).toBeInTheDocument();
      expect(screen.getByText('urgent')).toBeInTheDocument();
    });

    it('renders 3 priority dots', () => {
      render(<TaskCard task={mockTask} />);
      const dots = screen.getAllByRole('presentation');
      expect(dots.length).toBeGreaterThanOrEqual(3);
    });
  });

  describe('Interactions', () => {
    it('toggles complete on checkbox click', async () => {
      const onToggle = jest.fn();
      render(<TaskCard task={mockTask} onToggleComplete={onToggle} />);

      const checkbox = screen.getByRole('checkbox');
      fireEvent.click(checkbox);

      expect(onToggle).toHaveBeenCalledWith('task-1');
    });

    it('shows hover effects', () => {
      render(<TaskCard task={mockTask} />);
      const card = screen.getByRole('article');

      fireEvent.mouseEnter(card);
      // Hover state tested via CSS class changes
      expect(card).toHaveStyle({ transform: 'scale(1.02)' });
    });

    it('triggers delete action on delete button click', async () => {
      const onDelete = jest.fn();
      render(<TaskCard task={mockTask} onDelete={onDelete} />);

      // Hover to reveal delete button
      const card = screen.getByRole('article');
      fireEvent.mouseEnter(card);

      const deleteBtn = screen.getByLabelText('Delete task');
      fireEvent.click(deleteBtn);

      expect(onDelete).toHaveBeenCalledWith('task-1');
    });
  });

  describe('States', () => {
    it('shows completed state with strikethrough', () => {
      const completedTask = {
        ...mockTask,
        status: 'COMPLETED' as const,
      };
      render(<TaskCard task={completedTask} />);

      const title = screen.getByText('Review PR #142');
      expect(title).toHaveStyle('text-decoration: line-through');
    });

    it('shows overdue indicator when past due', () => {
      const overdueTask = {
        ...mockTask,
        dueDate: new Date(Date.now() - 86400000).toISOString(), // Yesterday
      };
      render(<TaskCard task={overdueTask} />);

      // Due date text should indicate overdue
      expect(screen.getByText(/overdue/i)).toBeInTheDocument();
    });

    it('is draggable', () => {
      render(<TaskCard task={mockTask} />);
      const card = screen.getByRole('article');
      expect(card).toHaveAttribute('draggable', 'true');
    });
  });

  describe('Accessibility', () => {
    it('has aria-label with task info', () => {
      render(<TaskCard task={mockTask} />);
      const card = screen.getByRole('article');
      expect(card).toHaveAttribute('aria-label');
      expect(card.getAttribute('aria-label')).toContain('Review PR #142');
      expect(card.getAttribute('aria-label')).toContain('High priority');
    });

    it('is keyboard focusable', () => {
      render(<TaskCard task={mockTask} />);
      const card = screen.getByRole('article');
      expect(card).toHaveAttribute('tabindex', '0');
    });

    it('announces completion state', () => {
      render(<TaskCard task={mockTask} />);
      fireEvent.click(screen.getByRole('checkbox'));
      // aria-live region should announce
    });
  });
});
```

### Component Test: TaskForm
```tsx
// components/todo/task-form.test.tsx
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { TaskForm } from './task-form';
import { TaskInput } from '@/types/task';

const mockOnSubmit = jest.fn();
const mockTasks = [
  { id: '1', name: 'Project Alpha', color: '#2563EB' },
];

describe('TaskForm', () => {
  beforeEach(() => {
    mockOnSubmit.mockClear();
  });

  describe('Validation', () => {
    it('shows error when title is empty on blur', async () => {
      render(<TaskForm onSubmit={mockOnSubmit} projects={mockTasks} />);

      const titleInput = screen.getByPlaceholderText('e.g., Review pull request #142');
      fireEvent.blur(titleInput);

      await waitFor(() => {
        expect(screen.getByText('Task title is required')).toBeInTheDocument();
      });
    });

    it('shows error for title exceeding 200 chars', async () => {
      render(<TaskForm onSubmit={mockOnSubmit} projects={mockTasks} />);

      const titleInput = screen.getByPlaceholderText('e.g., Review pull request #142');
      fireEvent.change(titleInput, {
        target: { value: 'a'.repeat(201) },
      });

      await waitFor(() => {
        expect(screen.getByText(/must be under 200 characters/)).toBeInTheDocument();
      });
    });

    it('shows error for invalid date', async () => {
      render(<TaskForm onSubmit={mockOnSubmit} projects={mockTasks} />);

      // Set a past date
      // Implementation depends on DatePicker component
    });

    it('shows error summary when multiple errors exist', async () => {
      render(<TaskForm onSubmit={mockOnSubmit} projects={mockTasks} />);

      // Submit empty form
      const submitBtn = screen.getByText('Create Task');
      fireEvent.click(submitBtn);

      await waitFor(() => {
        expect(screen.getByText(/Please fix \d+ error/)).toBeInTheDocument();
      });
    });

    it('clears error when valid input is provided', async () => {
      render(<TaskForm onSubmit={mockOnSubmit} projects={mockTasks} />);

      const titleInput = screen.getByPlaceholderText('e.g., Review pull request #142');
      fireEvent.blur(titleInput);

      // Verify error appears
      expect(screen.getByText('Task title is required')).toBeInTheDocument();

      // Type valid title
      fireEvent.change(titleInput, {
        target: { value: 'Valid Task Title' },
      });
      fireEvent.blur(titleInput);

      // Error should disappear
      await waitFor(() => {
        expect(screen.queryByText('Task title is required')).not.toBeInTheDocument();
      });
    });
  });

  describe('Submission', () => {
    it('calls onSubmit with valid data', async () => {
      render(<TaskForm onSubmit={mockOnSubmit} projects={mockTasks} />);

      fireEvent.change(screen.getByPlaceholderText('e.g., Review pull request #142'), {
        target: { value: 'New Task' },
      });

      fireEvent.click(screen.getByText('Create Task'));

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith(
          expect.objectContaining({ title: 'New Task' })
        );
      });
    });

    it('shows loading state during submission', async () => {
      mockOnSubmit.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 1000)));
      
      render(<TaskForm onSubmit={mockOnSubmit} projects={mockTasks} />);

      fireEvent.change(screen.getByPlaceholderText('e.g., Review pull request #142'), {
        target: { value: 'New Task' },
      });

      fireEvent.click(screen.getByText('Create Task'));

      expect(screen.getByText('Saving...')).toBeInTheDocument();
    });

    it('disables submit button while loading', async () => {
      mockOnSubmit.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 1000)));
      
      render(<TaskForm onSubmit={mockOnSubmit} projects={mockTasks} />);
      
      fireEvent.click(screen.getByText('Create Task'));
      
      expect(screen.getByText('Saving...')).toBeDisabled();
    });
  });

  describe('Recurring Task', () => {
    it('shows recurring pattern dropdown when isRecurring is checked', async () => {
      render(<TaskForm onSubmit={mockOnSubmit} projects={mockTasks} />);

      const checkbox = screen.getByLabelText('Recurring task');
      fireEvent.click(checkbox);

      await waitFor(() => {
        expect(screen.getByText('Repeat Pattern')).toBeInTheDocument();
      });
    });

    it('hides recurring pattern when unchecked', async () => {
      render(<TaskForm onSubmit={mockOnSubmit} projects={mockTasks} />);

      const checkbox = screen.getByLabelText('Recurring task');
      fireEvent.click(checkbox);
      fireEvent.click(checkbox);

      await waitFor(() => {
        expect(screen.queryByText('Repeat Pattern')).not.toBeInTheDocument();
      });
    });
  });

  describe('Reset', () => {
    it('clears form fields on reset', async () => {
      render(<TaskForm onSubmit={mockOnSubmit} projects={mockTasks} />);

      fireEvent.change(screen.getByPlaceholderText('e.g., Review pull request #142'), {
        target: { value: 'Some Task' },
      });

      fireEvent.click(screen.getByText('Reset'));

      expect(screen.getByPlaceholderText('e.g., Review pull request #142')).toHaveValue('');
    });
  });
});
```

### Hook Test: useTaskStore
```typescript
// store/use-task-store.test.ts
import { useTaskStore } from './use-task-store';
import { renderHook, act } from '@testing-library/react';

describe('useTaskStore', () => {
  beforeEach(() => {
    useTaskStore.persist.clearStorage();
  });

  describe('addTask', () => {
    it('adds a new task to the store', () => {
      const { result } = renderHook(() => useTaskStore());

      act(() => {
        result.current.addTask({
          title: 'Test Task',
          status: 'PENDING',
          priority: 'MEDIUM',
        });
      });

      expect(result.current.tasks).toHaveLength(1);
      expect(result.current.tasks[0].title).toBe('Test Task');
    });

    it('sets default values for optional fields', () => {
      const { result } = renderHook(() => useTaskStore());

      act(() => {
        result.current.addTask({ title: 'Task' });
      });

      expect(result.current.tasks[0].status).toBe('PENDING');
      expect(result.current.tasks[0].priority).toBe('MEDIUM');
    });
  });

  describe('updateTask', () => {
    it('updates an existing task', () => {
      const { result } = renderHook(() => useTaskStore());

      act(() => {
        result.current.addTask({ title: 'Original' });
      });

      const taskId = result.current.tasks[0].id;

      act(() => {
        result.current.updateTask(taskId, { title: 'Updated' });
      });

      expect(result.current.tasks[0].title).toBe('Updated');
    });
  });

  describe('deleteTask', () => {
    it('removes task from store', () => {
      const { result } = renderHook(() => useTaskStore());

      act(() => {
        result.current.addTask({ title: 'Task 1' });
        result.current.addTask({ title: 'Task 2' });
      });

      act(() => {
        result.current.deleteTask(result.current.tasks[0].id);
      });

      expect(result.current.tasks).toHaveLength(1);
    });
  });

  describe('toggleComplete', () => {
    it('toggles task status between PENDING and COMPLETED', () => {
      const { result } = renderHook(() => useTaskStore());

      act(() => {
        result.current.addTask({ title: 'Test Task' });
      });

      const taskId = result.current.tasks[0].id;

      act(() => {
        result.current.toggleComplete(taskId);
      });

      expect(result.current.tasks[0].status).toBe('COMPLETED');

      act(() => {
        result.current.toggleComplete(taskId);
      });

      expect(result.current.tasks[0].status).toBe('PENDING');
    });
  });

  describe('Computed Values', () => {
    it('calculates completedCount correctly', () => {
      const { result } = renderHook(() => useTaskStore());

      act(() => {
        result.current.addTask({ title: 'T1', status: 'COMPLETED' });
        result.current.addTask({ title: 'T2', status: 'PENDING' });
        result.current.addTask({ title: 'T3', status: 'COMPLETED' });
      });

      expect(result.current.completedCount).toBe(2);
    });

    it('filters tasks by search query', () => {
      const { result } = renderHook(() => useTaskStore());

      act(() => {
        result.current.addTask({ title: 'Buy groceries' });
        result.current.addTask({ title: 'Review PR' });
        result.current.addTask({ title: 'Write tests' });
        result.current.setSearchQuery('test');
      });

      expect(result.current.filteredTasks).toHaveLength(1);
      expect(result.current.filteredTasks[0].title).toBe('Write tests');
    });
  });

  describe('Undo', () => {
    it('reverts last action', () => {
      const { result } = renderHook(() => useTaskStore());

      act(() => {
        result.current.addTask({ title: 'Task to undo' });
      });

      expect(result.current.tasks).toHaveLength(1);

      act(() => {
        result.current.undoLastAction();
      });

      expect(result.current.tasks).toHaveLength(0);
    });
  });
});
```

### Unit Test: Utility Functions
```typescript
// lib/utils.test.ts
import { formatDate, formatRelativeTime, isOverdue } from './utils';

describe('formatDate', () => {
  it('formats date as MMM dd, yyyy', () => {
    const date = new Date('2025-03-15T10:00:00');
    expect(formatDate(date)).toBe('Mar 15, 2025');
  });

  it('handles invalid date gracefully', () => {
    expect(formatDate(new Date('invalid'))).toBe('N/A');
  });
});

describe('formatRelativeTime', () => {
  it('returns "Today" for current date', () => {
    const now = new Date();
    expect(formatRelativeTime(now)).toBe('Today');
  });

  it('returns "Tomorrow" for tomorrow', () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    expect(formatRelativeTime(tomorrow)).toBe('Tomorrow');
  });

  it('returns "X days overdue" for past date', () => {
    const past = new Date();
    past.setDate(past.getDate() - 3);
    expect(formatRelativeTime(past)).toBe('3 days overdue');
  });
});

describe('isOverdue', () => {
  it('returns true for past due date', () => {
    const past = new Date();
    past.setDate(past.getDate() - 1);
    expect(isOverdue(past, 'PENDING')).toBe(true);
  });

  it('returns false for future due date', () => {
    const future = new Date();
    future.setDate(future.getDate() + 1);
    expect(isOverdue(future, 'PENDING')).toBe(false);
  });

  it('returns false for completed tasks', () => {
    const past = new Date();
    past.setDate(past.getDate() - 1);
    expect(isOverdue(past, 'COMPLETED')).toBe(false);
  });
});
```

## Integration Testing (Jest + React Testing Library)

```tsx
// __tests__/integration/task-form.integration.test.tsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@/store/use-theme-store';
import { TaskForm } from '@/components/todo/task-form';
import { server } from '../__mocks__/server';

function setup(options: { tasks?: any[] } = {}) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TaskForm
          projects={options.tasks || []}
          onSubmit={jest.fn()}
        />
      </ThemeProvider>
    </QueryClientProvider>
  );
}

describe('TaskForm Integration', () => {
  it('submits form via API and updates task list', async () => {
    setup();

    fireEvent.change(screen.getByPlaceholderText(/task title/i), {
      target: { value: 'Integration Test Task' },
    });

    fireEvent.click(screen.getByText(/create task/i));

    await waitFor(() => {
      expect(screen.getByText(/task created/i)).toBeInTheDocument();
    });
  });

  it('shows server validation errors', async () => {
    server.use(
      rest.post('/api/v1/tasks', (req, res, ctx) => {
        return res(
          ctx.status(400),
          ctx.json({ success: false, error: 'Title too long' })
        );
      })
    );

    setup();
    // ... test error display
  });
});
```

## E2E Testing (Playwright)

### Global Setup
```typescript
// tests/e2e/global-setup.ts
import { chromium, FullConfig } from '@playwright/test';

export default async function globalSetup(config: FullConfig) {
  const { baseURL } = config.projects[0].use;
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();

  // Seed test data via API
  await page.request.post(`${baseURL}/api/v1/tasks/seed`, {
    data: {
      count: 20,
      projects: ['Work', 'Personal', 'Learning'],
    },
  });

  await browser.close();
}
```

### Playwright Configuration
```typescript
// playwright.config.ts
import type { PlaywrightTestConfig } from '@playwright/test';

const config: PlaywrightTestConfig = {
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [
    ['html', { open: 'never' }],
    ['list'],
    ['json', { outputFile: 'test-results.json' }],
  ],
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    viewport: { width: 1280, height: 720 },
    ignoreHTTPSErrors: true,
  },

  projects: [
    {
      name: 'chromium',
      use: { ...config.use, browserName: 'chromium' },
    },
    {
      name: 'firefox',
      use: { ...config.use, browserName: 'firefox' },
    },
    {
      name: 'webkit',
      use: { ...config.use, browserName: 'webkit' },
    },
    {
      name: 'Mobile Chrome',
      use: {
        ...config.use,
        browserName: 'chromium',
        viewport: { width: 375, height: 667 },
        userAgent:
          'Mozilla/5.0 (Linux; Android 10; Pixel 4) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/90.0.4430.91 Mobile Safari/537.36',
      },
    },
  ],

  webServer: {
    command: 'npm run dev',
    port: 3000,
    reuseExistingServer: !process.env.CI,
    timeout: 120 * 1000,
  },
};

export default config;
```

### Page Object Model
```typescript
// tests/e2e/pages/task-page.ts
import { Page, Locator, expect } from '@playwright/test';

export class TaskPage {
  readonly page: Page;
  readonly newTaskButton: Locator;
  readonly taskList: Locator;
  readonly searchInput: Locator;
  readonly filterDropdown: Locator;

  constructor(page: Page) {
    this.page = page;
    this.newTaskButton = page.getByRole('button', { name: /new task/i });
    this.taskList = page.locator('[data-testid="task-list"]');
    this.searchInput = page.getByPlaceholderText(/search tasks/i);
    this.filterDropdown = page.locator('[data-testid="filter-dropdown"]');
  }

  async goto() {
    await this.page.goto('/tasks');
  }

  async createTask(title: string, description?: string) {
    await this.newTaskButton.click();
    await this.page.getByRole('textbox', { name: /title/i }).fill(title);
    if (description) {
      await this.page.getByRole('textbox', { name: /description/i }).fill(description);
    }
    await this.page.getByRole('button', { name: /create/i }).click();
  }

  async filterByStatus(status: string) {
    await this.filterDropdown.click();
    await this.page.getByRole('option', { name: new RegExp(status, 'i') }).click();
  }

  async search(query: string) {
    await this.searchInput.fill(query);
  }

  async getTaskCard(title: string): Promise<Locator> {
    return this.taskList.locator(`[data-testid="task-card"]`, {
      has: this.page.getByText(title),
    });
  }

  async dragTaskToColumn(taskTitle: string, columnName: string) {
    const taskCard = this.getTaskCard(taskTitle);
    const column = this.page.getByRole('region', { name: new RegExp(columnName, 'i') });

    await taskCard.dragTo(column);
  }
}
```

### E2E Test: Task CRUD
```typescript
// tests/e2e/task-crud.spec.ts
import { test, expect } from '@playwright/test';
import { TaskPage } from './pages/task-page';

test.describe('Task CRUD Operations', () => {
  let taskPage: TaskPage;

  test.beforeEach(async ({ page }) => {
    taskPage = new TaskPage(page);
    await taskPage.goto();
  });

  test('should create a new task', async ({ page }) => {
    const taskTitle = `Test Task ${Date.now()}`;

    await taskPage.createTask(taskTitle, 'Test description');

    const taskCard = taskPage.getTaskCard(taskTitle);
    await expect(taskCard).toBeVisible();
    await expect(taskCard).toContainText(taskTitle);
  });

  test('should edit a task', async ({ page }) => {
    const originalTitle = `Edit Me ${Date.now()}`;
    const updatedTitle = `Updated Title`;

    await taskPage.createTask(originalTitle);

    const taskCard = taskPage.getTaskCard(originalTitle);
    await taskCard.hover();
    await taskCard.getByRole('button', { name: /edit/i }).click();

    await page.getByRole('textbox', { name: /title/i }).fill(updatedTitle);
    await page.getByRole('button', { name: /update/i }).click();

    await expect(taskPage.getTaskCard(updatedTitle)).toBeVisible();
    await expect(taskPage.getTaskCard(originalTitle)).not.toBeVisible();
  });

  test('should delete a task', async ({ page }) => {
    const taskTitle = `Delete Me ${Date.now()}`;

    await taskPage.createTask(taskTitle);
    await expect(taskPage.getTaskCard(taskTitle)).toBeVisible();

    const taskCard = taskPage.getTaskCard(taskTitle);
    await taskCard.hover();
    await taskCard.getByRole('button', { name: /delete/i }).click();

    await page.on('dialog', dialog => dialog.accept());

    await expect(taskPage.getTaskCard(taskTitle)).not.toBeVisible();
  });

  test('should complete a task', async ({ page }) => {
    const taskTitle = `Complete Me ${Date.now()}`;

    await taskPage.createTask(taskTitle);

    const taskCard = taskPage.getTaskCard(taskTitle);
    const checkbox = taskCard.getByRole('checkbox');
    await checkbox.check();

    await expect(checkbox).toBeChecked();
  });

  test('should search tasks', async ({ page }) => {
    const task1 = `Search Task 1 ${Date.now()}`;
    const task2 = `Different Task ${Date.now()}`;

    await taskPage.createTask(task1);
    await taskPage.createTask(task2);

    await taskPage.search('Search Task 1');

    await expect(taskPage.getTaskCard(task1)).toBeVisible();
    await expect(taskPage.getTaskCard(task2)).not.toBeVisible();
  });
});
```

### E2E Test: Drag & Drop
```typescript
// tests/e2e/drag-drop.spec.ts
import { test, expect } from '@playwright/test';
import { TaskPage } from './pages/task-page';

test.describe('Kanban Drag & Drop', () => {
  let taskPage: TaskPage;

  test.beforeEach(async ({ page }) => {
    taskPage = new TaskPage(page);
    await taskPage.goto();
  });

  test('should move task between columns', async ({ page }) => {
    const taskTitle = `Drag Task ${Date.now()}`;

    // Create task in To Do
    await taskPage.createTask(taskTitle);

    // Verify it's in To Do column
    const todoColumn = page.getByRole('region', { name: /to do/i });
    const inProgressColumn = page.getByRole('region', { name: /in progress/i });

    await expect(todoColumn.locator('[data-testid="task-card"]')).toContainText(taskTitle);

    // Drag to In Progress
    await taskPage.dragTaskToColumn(taskTitle, 'In Progress');

    // Verify move
    await expect(inProgressColumn.locator('[data-testid="task-card"]')).toContainText(taskTitle);
    await expect(todoColumn.locator('[data-testid="task-card"]')).not.toContainText(taskTitle);
  });

  test('should reorder tasks within a column', async ({ page }) => {
    const task1 = `Task A ${Date.now()}`;
    const task2 = `Task B ${Date.now()}`;

    await taskPage.createTask(task1);
    await taskPage.createTask(task2);

    // Drag task2 above task1
    const taskCard1 = taskPage.getTaskCard(task1);
    const taskCard2 = taskPage.getTaskCard(task2);

    await taskCard2.dragTo(taskCard1);

    // Verify order (task2 should be first now)
    const firstCard = page.locator('[data-testid="task-list"] [data-testid="task-card"]').first();
    await expect(firstCard).toContainText(task2);
  });
});
```

### E2E Test: Responsive Behavior
```typescript
// tests/e2e/responsive.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Responsive Design', () => {
  test('should show sidebar on desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/dashboard');

    const sidebar = page.locator('[data-testid="sidebar"]');
    await expect(sidebar).toBeVisible();
  });

  test('should show bottom nav on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/dashboard');

    const bottomNav = page.locator('[data-testid="bottom-nav"]');
    const sidebar = page.locator('[data-testid="sidebar"]');

    await expect(bottomNav).toBeVisible();
    await expect(sidebar).not.toBeVisible();
  });

  test('should collapse sidebar on tablet', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/dashboard');

    const sidebar = page.locator('[data-testid="sidebar"]');
    // Sidebar should be collapsible
    const collapseBtn = sidebar.locator('[data-testid="collapse-btn"]');

    await collapseBtn.click();
    // Verify collapsed state
  });

  test('should switch to mobile nav at breakpoint', async ({ page }) => {
    // Start desktop
    await page.setViewportSize({ width: 1200, height: 800 });
    await page.goto('/dashboard');

    const desktopNavbar = page.locator('[data-testid="desktop-navbar"]');
    const mobileNavbar = page.locator('[data-testid="mobile-navbar"]');

    await expect(desktopNavbar).toBeVisible();
    await expect(mobileNavbar).not.toBeVisible();

    // Resize to mobile
    await page.setViewportSize({ width: 375, height: 667 });

    await expect(desktopNavbar).not.toBeVisible();
    await expect(mobileNavbar).toBeVisible();
  });
});
```

### E2E Test: Theme Switching
```typescript
// tests/e2e/theme-switching.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Theme System', () => {
  test('should switch between themes', async ({ page }) => {
    await page.goto('/settings/theme');

    // Switch to dark theme
    await page.getByRole('button', { name: /midnight dark/i }).click();

    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-theme', 'midnight-dark');
  });

  test('should persist theme preference on reload', async ({ page }) => {
    await page.goto('/settings/theme');
    await page.getByRole('button', { name: /forest green/i }).click();

    await page.reload();

    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-theme', 'forest');
  });

  test('should apply theme colors to components', async ({ page }) => {
    await page.goto('/settings/theme');
    await page.getByRole('button', { name: /sunset warm/i }).click();

    // Check that CSS variables are updated
    const primaryColor = await page.evaluate(() => {
      return getComputedStyle(document.documentElement).getPropertyValue('--primary').trim();
    });

    expect(primaryColor).toContain('25'); // HSL hue for orange
  });
});
```

### E2E Test: Command Palette
```typescript
// tests/e2e/command-palette.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Command Palette', () => {
  test('should open with Ctrl+K', async ({ page }) => {
    await page.goto('/dashboard');
    await page.keyboard.press('Control+k');

    const palette = page.locator('[data-testid="command-palette"]');
    await expect(palette).toBeVisible();
    await expect(palette.locator('input')).toBeFocused();
  });

  test('should close with Escape', async ({ page }) => {
    await page.goto('/dashboard');
    await page.keyboard.press('Control+k');

    await page.keyboard.press('Escape');

    const palette = page.locator('[data-testid="command-palette"]');
    await expect(palette).not.toBeVisible();
  });

  test('should navigate to page on command select', async ({ page }) => {
    await page.goto('/dashboard');
    await page.keyboard.press('Control+k');

    await page.getByText('Calendar').click();

    await expect(page).toHaveURL(/.*calendar/);
  });

  test('should filter results on search', async ({ page }) => {
    await page.goto('/dashboard');
    await page.keyboard.press('Control+k');

    await page.keyboard.type('task');

    const results = page.locator('[data-testid="command-results"]');
    await expect(results).toContainText('task');
  });
});
```

## Performance Testing

### Lighthouse Audit Script
```javascript
// tests/performance/lighthouse-audit.js
const lighthouse = require('lighthouse');
const chromeLauncher = require('chrome-launcher');

async function runAudit(url) {
  const chrome = await chromeLauncher.launch({ chromeFlags: ['--headless'] });

  const options = {
    logLevel: 'info',
    output: 'json',
    port: chrome.port,
  };

  const runnerResult = await lighthouse(url, options);

  console.log('Lighthouse Results:', {
    performance: runnerResult.lhr.categories.performance.score * 100,
    accessibility: runnerResult.lhr.categories.accessibility.score * 100,
    'best-practices': runnerResult.lhr.categories['best-practices'].score * 100,
    seo: runnerResult.lhr.categories.seo.score * 100,
    pwa: runnerResult.lhr.categories.pwa.score * 100,
    fcp: runnerResult.lhr.audits['first-contentful-paint'].numericValue,
    lcp: runnerResult.lhr.audits['largest-contentful-paint'].numericValue,
    tbt: runnerResult.lhr.audits['total-blocking-time'].numericValue,
    cls: runnerResult.lhr.audits['cumulative-layout-shift'].numericValue,
  });

  await chrome.kill();
  return runnerResult;
}

// Run audit
runAudit('http://localhost:3000/dashboard').catch(console.error);
```

## CI/CD Integration

### GitHub Actions Workflow
```yaml
# .github/workflows/test.yml
name: Tests

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]

jobs:
  unit-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npm run test:unit -- --coverage
      - uses: codecov/codecov-action@v3

  e2e-tests:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        browser: [chromium, firefox, webkit]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - uses: actions/setup-python@v5
        with:
          python-version: '3.11'
      - run: npm ci
      - run: pip install -r ai-services/requirements.txt
      - name: Start app
        run: npm run dev &
        env:
          NODE_ENV: test
      - name: Run E2E tests
        run: npx playwright test --project=${{ matrix.browser }}
      - uses: actions/upload-artifact@v4
        if: failure()
        with:
          name: playwright-report-${{ matrix.browser }}
          path: playwright-report/

  performance:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npm run test:perf
```

## Coverage Requirements by Category

| Category | Target Coverage | Priority |
|----------|----------------|----------|
| Utils/Date Helpers | 95%+ | High |
| Validation Schemas | 90%+ | High |
| Zustand Stores | 85%+ | High |
| API Client | 80%+ | Medium |
| Components | 80%+ | Medium |
| Hooks | 85%+ | Medium |
| Services (Backend) | 85%+ | High |
| Controllers | 80%+ | High |
| E2E Critical Flows | 100% | Critical |

## Test Data Management

### Factories
```typescript
// tests/factories/task.factory.ts
import { faker } from '@faker-js/faker';
import { Task, TaskStatus, Priority } from '@/types/task';

export function createTask(overrides?: Partial<Task>): Task {
  const statuses: TaskStatus[] = ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'];
  const priorities: Priority[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

  return {
    id: faker.string.uuid(),
    title: faker.lorem.words(3),
    description: faker.lorem.paragraph(),
    status: overrides?.status || faker.helpers.arrayElement(statuses),
    priority: overrides?.priority || faker.helpers.arrayElement(priorities),
    dueDate: faker.date.future().toISOString(),
    completedAt: undefined,
    tags: faker.helpers.arrayElements(['work', 'personal', 'urgent', 'meeting']),
    subtasks: [],
    attachments: [],
    projectId: faker.helpers.maybe(() => faker.string.uuid()),
    isRecurring: false,
    recurringPattern: undefined,
    createdAt: faker.date.past().toISOString(),
    updatedAt: faker.date.recent().toISOString(),
    ...overrides,
  };
}
```

## Debugging Tools

```bash
# Run specific test
npx jest --testPathPattern="task-card"

# Run with coverage
npx jest --coverage --coverageReporters=text-lcov

# Playwright UI mode
npx playwright test --ui

# Playwright trace viewer
npx playwright show-trace trace.zip

# Debug E2E test
npx playwright test --debug --headed

# Run only failed tests
npx playwright test --reporter=line --retries=2
```

This skill ensures the Todo Website has a robust, comprehensive test suite that catches bugs early and maintains high quality across all layers.