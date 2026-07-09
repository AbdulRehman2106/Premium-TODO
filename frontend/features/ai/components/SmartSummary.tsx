"use client";

import { useState, useEffect } from "react";
import { Bot, Loader2, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTaskStore } from "@/stores/taskStore";
import { useAuthStore } from "@/stores/authStore";
import { API_URL } from "@/lib/config";

export function SmartSummary() {
  const { tasks } = useTaskStore();
  const token = useAuthStore((s) => s.token);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (tasks.length === 0) {
      setAnalysis("No tasks yet. Add your first task to get AI-powered insights.");
      return;
    }

    const fetchAnalysis = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`${API_URL}/ai/analyze`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            tasks: tasks.map((t) => ({
              title: t.title,
              status: t.status,
              priority: t.priority,
              date: t.date,
              time: t.time,
              recurrence: t.recurrence || "none",
              reminder_time: t.reminderTime || 5,
            })),
          }),
        });
        if (res.ok) {
          const data = await res.json();
          setAnalysis(data.analysis || "Analysis complete.");
        } else {
          setError("Analysis unavailable");
          setAnalysis(getLocalSummary());
        }
      } catch {
        setError("Could not connect to AI service");
        setAnalysis(getLocalSummary());
      } finally {
        setLoading(false);
      }
    };

    fetchAnalysis();
  }, [tasks, token]);

  function getLocalSummary() {
    const done = tasks.filter((t) => t.status === "done").length;
    const urgent = tasks.filter((t) => t.priority === "urgent").length;
    return `${done} task${done !== 1 ? "s" : ""} completed. ${tasks.length} total task${tasks.length !== 1 ? "s" : ""} in workspace.`;
  }

  const completed = tasks.filter((t) => t.status === "done").length;
  const total = tasks.length;

  return (
    <Card className="rounded-3xl border-primary/20 bg-primary/5">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm text-primary">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Bot className="h-4 w-4" />}
          AI Workspace Summary
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading && tasks.length > 0 ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-3 w-3 animate-spin" />
            Analyzing your tasks...
          </div>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">
              {analysis || `${completed}/${total} tasks completed`}
            </p>
            {error && (
              <p className="text-[10px] text-muted-foreground/50 mt-1 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                Local summary (AI offline)
              </p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
