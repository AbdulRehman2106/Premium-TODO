"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Sparkles, CalendarDays, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Task, useTaskStore } from "@/stores/taskStore";
import { useAuthStore } from "@/stores/authStore";
import { API_URL } from "@/lib/config";

interface SmartSchedulerProps {
  tasks: Task[];
}

export function SmartScheduler({ tasks }: SmartSchedulerProps) {
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (tasks.length === 0) {
      setAnalysis(null);
      setError(null);
      return;
    }
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    const fetchAnalysis = async () => {
      try {
        const { token, isGuest } = useAuthStore.getState();

        // Map frontend Task -> backend TaskBase (snake_case)
        const body = {
          tasks: tasks.map((t) => ({
            title: t.title,
            description: t.description || null,
            status: t.status,
            priority: t.priority,
            date: t.date,
            time: t.time,
            recurrence: t.recurrence || "none",
            reminder_time: t.reminderTime ?? 5,
            tags: t.tags?.length ? JSON.stringify(t.tags) : null,
          })),
        };

        const headers: Record<string, string> = {
          "Content-Type": "application/json",
        };
        if (token) headers["Authorization"] = `Bearer ${token}`;

        const res = await fetch(`${API_URL}/ai/analyze`, {
          method: "POST",
          headers,
          body: JSON.stringify(body),
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.detail || "AI analysis failed");
        }

        const data = await res.json();
        if (!cancelled) setAnalysis(data.analysis);
      } catch (err: any) {
        if (!cancelled) setError(err.message || "Failed to get AI suggestions");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    fetchAnalysis();
    return () => { cancelled = true; };
  }, [tasks]);

  // Parse analysis text into individual suggestion lines
  const suggestions: string[] = analysis
    ? analysis
        .split("\n")
        .map((l) => l.trim())
        .filter((l) => l.length > 0 && !l.startsWith("```"))
    : [];

  // ─── Empty state ──────────────────────────────────────────────
  if (tasks.length === 0) {
    return (
      <Card className="rounded-3xl border-primary/20 bg-gradient-to-br from-primary/10 to-transparent">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-primary">
            <Sparkles className="h-5 w-5" /> AI Smart Scheduler
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Add tasks first to get AI scheduling suggestions.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="rounded-3xl border-primary/20 bg-gradient-to-br from-primary/10 to-transparent">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-primary">
          <Sparkles className="h-5 w-5" /> AI Smart Scheduler
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Analyzing your workload...
          </div>
        ) : error ? (
          <p className="text-sm text-destructive">{error}</p>
        ) : suggestions.length > 0 ? (
          <>
            <p className="text-sm text-muted-foreground">
              AI has analyzed your workload and suggests the following:
            </p>
            <div className="space-y-2">
              {suggestions.map((suggestion, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-2 bg-background rounded-lg border"
                >
                  <span className="text-sm font-medium">{suggestion}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 text-xs rounded-full"
                  >
                    Reschedule
                  </Button>
                </div>
              ))}
            </div>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">
            No suggestions available. Your schedule looks balanced.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
