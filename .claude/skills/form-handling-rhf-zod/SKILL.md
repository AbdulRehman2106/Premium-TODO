# form-handling-rhf-zod

You are an expert in **React Hook Form + Zod** for the Todo Website. You build delightful, accessible forms with excellent validation, clear error states, loading indicators, and smooth UX.

## Core Principles

1. **Type-Safe Forms** — Every form has a matching Zod schema + TypeScript type. No runtime mismatches.
2. **Minimal Re-renders** — Use Controller for controlled components, `register` for native inputs.
3. **Instant Validation** — Validate on blur + onChange, show errors as users type.
4. **Clear Error UX** — Specific error messages, not just "invalid input".
5. **Loading State** — Immediate visual feedback on submit with loading spinner.
6. **Accessibility** — Every field has proper labels, descriptions, and error announcements.

## Shared Validation Schemas (Zod)

### Task Schema
```typescript
import { z } from "zod";

export const taskSchema = z.object({
  title: z
    .string()
    .min(1, "Task title is required")
    .max(200, "Title must be under 200 characters"),
  description: z
    .string()
    .max(2000, "Description must be under 2000 characters")
    .optional(),
  status: z.enum(["PENDING", "IN_PROGRESS", "COMPLETED", "CANCELLED"]).default("PENDING"),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]).default("MEDIUM"),
  dueDate: z
    .string()
    .optional()
    .refine((val) => !val || new Date(val) > new Date(), "Due date must be in the future"),
  projectId: z.string().optional().nullable(),
  tags: z.array(z.string()).max(10, "Maximum 10 tags").optional().default([]),
  subtasks: z
    .array(z.object({
      title: z.string().min(1, "Subtask title is required").max(200),
      done: z.boolean().default(false),
    }))
    .max(50, "Maximum 50 subtasks")
    .optional()
    .default([]),
  attachments: z
    .array(z.object({
      name: z.string(),
      url: z.string().url(),
      type: z.string(),
      size: z.number(),
    }))
    .max(5, "Maximum 5 attachments")
    .optional()
    .default([]),
  isRecurring: z.boolean().default(false),
  recurringPattern: z
    .enum(["daily", "weekly", "monthly"])
    .optional()
    .refine((val, ctx) => {
      if (ctx.parent.isRecurring && !val) return false;
      return true;
    }, "Recurring pattern is required for recurring tasks"),
});

export type TaskInput = z.infer<typeof taskSchema>;
```

### Project Schema
```typescript
export const projectSchema = z.object({
  name: z
    .string()
    .min(1, "Project name is required")
    .max(100, "Project name must be under 100 characters"),
  description: z
    .string()
    .max(500, "Description must be under 500 characters")
    .optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Invalid color format").optional(),
  icon: z.string().max(5).optional(),
});

export type ProjectInput = z.infer<typeof projectSchema>;
```

### Settings Schema
```typescript
export const settingsSchema = z.object({
  name: z.string().min(1, "Name is required").max(50),
  email: z.string().email("Invalid email address"),
  theme: z.enum(["professional-light", "midnight-dark", "nordic", "sunset", "forest", "ocean", "custom"]).default("professional-light"),
  notifications: z.object({
    email: z.boolean().default(true),
    browser: z.boolean().default(true),
    dueDateReminder: z.boolean().default(true),
    weeklyReport: z.boolean().default(false),
  }),
  dateFormat: z.enum(["MM/dd/yyyy", "dd/MM/yyyy", "yyyy-MM-dd"]).default("MM/dd/yyyy"),
  timeFormat: z.enum(["12h", "24h"]).default("12h"),
});
```

## Task Form Component

```tsx
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DatePicker } from "@/components/ui/date-picker";
import { Checkbox } from "@/components/ui/checkbox";
import { TagInput } from "@/components/ui/tag-input";
import { PriorityBadge } from "@/components/ui/priority-badge";
import { Spinner } from "@/components/ui/spinner";
import { SubtaskList } from "@/components/todo/subtask-list";
import { AttachmentUpload } from "@/components/todo/attachment-upload";

function TaskForm({ task, onSubmit, isLoading }: TaskFormProps) {
  const form = useForm<TaskInput>({
    resolver: zodResolver(taskSchema),
    defaultValues: task || {
      title: "",
      description: "",
      status: "PENDING",
      priority: "MEDIUM",
      tags: [],
      subtasks: [],
      isRecurring: false,
    },
    mode: "onBlur", // Validate on blur for smooth UX
  });

  const isRecurring = form.watch("isRecurring");
  const errors = form.formState.errors;

  const handleSubmit = async (data: TaskInput) => {
    try {
      await onSubmit(data);
      toast.success(task ? "Task updated!" : "Task created!", {
        icon: "✅",
        description: `Task "${data.title}" ${task ? "updated" : "created"} successfully.`,
      });
    } catch (error) {
      toast.error("Something went wrong", {
        description: "Please try again or check your input.",
      });
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        {/* Title */}
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-base font-semibold">
                Task Title <span className="text-destructive">*</span>
              </FormLabel>
              <FormControl>
                <Input
                  placeholder="e.g., Review pull request #142"
                  className="text-base h-12"
                  maxLength={200}
                  {...field}
                />
              </FormControl>
              <FormDescription className="flex justify-between">
                <span>Be specific about what needs to be done</span>
                <span className={cn(
                  field.value?.length > 180 && "text-destructive"
                )}
                >
                  {field.value?.length || 0}/200
                </span>
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Description */}
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Add details, notes, or context..."
                  className="resize-none h-24"
                  maxLength={2000}
                  {...field}
                />
              </FormControl>
              <FormDescription>
                Markdown supported · {field.value?.length || 0}/2000
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Priority & Status */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="priority"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Priority</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="LOW">
                      <div className="flex items-center gap-2">
                        <Circle className="w-3 h-3 text-green-500 fill-green-500" />
                        Low
                      </div>
                    </SelectItem>
                    <SelectItem value="MEDIUM">
                      <div className="flex items-center gap-2">
                        <Circle className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                        Medium
                      </div>
                    </SelectItem>
                    <SelectItem value="HIGH">
                      <div className="flex items-center gap-2">
                        <Circle className="w-3 h-3 text-orange-500 fill-orange-500" />
                        High
                      </div>
                    </SelectItem>
                    <SelectItem value="CRITICAL">
                      <div className="flex items-center gap-2">
                        <Circle className="w-3 h-3 text-red-500 fill-red-500" />
                        Critical
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Status</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {STATUS_OPTIONS.map(status => (
                      <SelectItem key={status.value} value={status.value}>
                        <div className="flex items-center gap-2">
                          <status.icon />
                          {status.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Due Date */}
        <FormField
          control={form.control}
          name="dueDate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Due Date</FormLabel>
              <FormControl>
                <DatePicker
                  date={field.value ? new Date(field.value) : undefined}
                  onDateChange={(date) => field.onChange(date?.toISOString())}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Recurring */}
        <FormField
          control={form.control}
          name="isRecurring"
          render={({ field }) => (
            <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
              <div className="space-y-1 leading-none">
                <FormLabel>Recurring task</FormLabel>
                <FormDescription>
                  This task will automatically repeat
                </FormDescription>
              </div>
            </FormItem>
          )}
        />

        <AnimatePresence>
          {isRecurring && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
            >
              <FormField
                control={form.control}
                name="recurringPattern"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Repeat Pattern</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select frequency" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="daily">Every day</SelectItem>
                        <SelectItem value="weekly">Every week</SelectItem>
                        <SelectItem value="monthly">Every month</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tags */}
        <FormField
          control={form.control}
          name="tags"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tags</FormLabel>
              <FormControl>
                <TagInput
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="Type and press Enter"
                />
              </FormControl>
              <FormDescription>
                Add labels to organize tasks (max 10)
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Project */}
        <FormField
          control={form.control}
          name="projectId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Project</FormLabel>
              <Select
                onValueChange={field.onChange}
                defaultValue={field.value || undefined}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select project (optional)" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {projects.map(project => (
                    <SelectItem key={project.id} value={project.id}>
                      <div className="flex items-center gap-2">
                        <span
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: project.color }}
                        />
                        {project.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Subtasks */}
        <FormItem>
          <FormLabel>Subtasks</FormLabel>
          <SubtaskList
            subtasks={form.watch("subtasks") || []}
            onChange={(subtasks) => form.setValue("subtasks", subtasks)}
          />
          <FormDescription>
            Break this task into smaller steps
          </FormDescription>
          <FormMessage />
        </FormItem>

        {/* Attachments */}
        <FormField
          control={form.control}
          name="attachments"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Attachments</FormLabel>
              <FormControl>
                <AttachmentUpload
                  attachments={field.value || []}
                  onAttachmentsChange={field.onChange}
                  maxFiles={5}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Error Summary */}
        <AnimatePresence>
          {Object.keys(errors).length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="rounded-md bg-destructive/10 border border-destructive/30 p-3"
            >
              <p className="text-sm text-destructive font-medium mb-1">
                Please fix {Object.keys(errors).length} error(s):
              </p>
              <ul className="text-sm text-destructive/80 list-disc list-inside space-y-0.5">
                {Object.entries(errors).map(([field, error]) => (
                  <li key={field}>{error.message}</li>
                ))}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Actions */}
        <div className="flex gap-3 pt-4">
          <Button type="submit" className="flex-1" disabled={isLoading}>
            {isLoading ? (
              <>
                <Spinner className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : task ? (
              "Update Task"
            ) : (
              "Create Task"
            )}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => form.reset()}
            disabled={isLoading}
          >
            Reset
          </Button>
        </div>
      </form>
    </Form>
  );
}
```

## Form Field Patterns

### Standard Field Structure
```tsx
// Pattern for every form field
<FormField
  control={form.control}
  name="fieldName"
  render={({ field, fieldState }) => (
    <FormItem>
      <FormLabel>Label <span className="text-destructive">*</span></FormLabel>
      <FormControl>
        <Input {...field} />
      </FormControl>
      <FormDescription>Helper text</FormDescription>
      <FormMessage />
      {/* OR custom error display */}
      {fieldState.error && (
        <motion.p
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-xs text-destructive mt-1 flex items-center gap-1"
        >
          <AlertCircle className="w-3 h-3" />
          {fieldState.error.message}
        </motion.p>
      )}
    </FormItem>
  )}
/>
```

### Input with Icon Prefix
```tsx
<FormField
  control={form.control}
  name="title"
  render={({ field }) => (
    <FormItem>
      <FormControl>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            className="pl-10"
            placeholder="Search..."
            {...field}
          />
        </div>
      </FormControl>
      <FormMessage />
    </FormItem>
  )}
/>
```

## Error Display Patterns

### Inline Error
```tsx
// Shows below the field with animation
<FormMessage className="flex items-center gap-1 text-xs text-destructive mt-1" />
```

### Floating Error Toast
```tsx
// When form has errors, show a summary toast
useEffect(() => {
  const firstError = Object.values(errors)[0];
  if (firstError) {
    toast.error("Validation Error", {
      description: firstError.message,
    });
  }
}, [errors]);
```

### Field-Level Error Badge
```tsx
// Small badge next to the field border
const errorBorder = errors.fieldName
  ? "border-destructive ring-destructive/20"
  : "border-border";
```

## Loading States

### Submit Loading
```tsx
<Button type="submit" disabled={isSubmitting} className="relative">
  {isSubmitting ? (
    <>
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
        className="absolute left-4 top-1/2 -translate-y-1/2"
      >
        <Loader2 className="w-4 h-4" />
      </motion.div>
      <span className="ml-6">Saving...</span>
    </>
  ) : (
    "Save Task"
  )}
</Button>
```

### Field-Level Loading (e.g., Search in Select)
```tsx
<Select>
  <SelectTrigger>
    <SelectValue placeholder="Select project..." />
  </SelectTrigger>
  <SelectContent>
    {isSearching && (
      <div className="p-2 text-center text-sm text-muted-foreground">
        <Spinner className="w-4 h-4 mx-auto animate-spin" />
      </div>
    )}
    {/* Options */}
  </SelectContent>
</Select>
```

## Form UX Patterns

### Auto-Save Indicator
```tsx
function AutoSaveIndicator({ status }: { status: 'saved' | 'saving' | 'error' }) {
  const config = {
    saved: { text: "Saved", color: "text-success", icon: <Check /> },
    saving: { text: "Saving...", color: "text-muted-foreground", icon: <Loader2 className="animate-spin" /> },
    error: { text: "Failed to save", color: "text-destructive", icon: <X /> },
  };

  const { text, color, icon } = config[status];

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      className={cn("flex items-center gap-1 text-xs", color)}
    >
      {icon}
      {text}
    </motion.div>
  );
}
```

### Draft Recovery
```tsx
// Recover unsaved form data on page reload
function useDraftRecovery(formKey: string, defaultValues: any) {
  useEffect(() => {
    const draft = localStorage.getItem(`draft_${formKey}`);
    if (draft) {
      try {
        form.reset(JSON.parse(draft));
      } catch { /* ignore corrupt data */ }
    }
  }, []);

  // Auto-save draft on change
  useEffect(() => {
    const subscription = form.watch((value) => {
      localStorage.setItem(`draft_${formKey}`, JSON.stringify(value));
    });
    return () => subscription.unsubscribe();
  }, [form]);
}
```

## Accessibility Checklist
- Every input has a visible `<FormLabel>` (not just placeholder)
- Error messages are announced via `aria-live="assertive"`
- `aria-describedby` links inputs to error messages
- All form controls reachable via Tab in logical order
- Focus automatically moves to first error field on submit
- Required fields marked with `*` and `aria-required="true"`
- Loading states announced: "Saving, please wait"

This skill ensures the Todo Website has professional, type-safe forms with excellent validation and user experience.