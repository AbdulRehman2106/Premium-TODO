"use client";
import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, FileText, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTaskStore, Task } from "@/stores/taskStore";

type ImportResult = { merged: number; total: number; errors: string[] };

function parseTodoistJSON(json: any): Partial<Task>[] {
  if (json.projects && json.items) {
    // Todoist export format
    return (json.items || []).map((item: any) => ({
      title: item.content || item.title || "Untitled",
      description: item.description || "",
      priority: item.priority === 4 ? "urgent" : item.priority === 3 ? "high" : item.priority === 2 ? "medium" : "low",
      date: item.due?.date || "",
      status: item.checked ? "done" : "todo",
      tags: item.labels || [],
    }));
  }
  // Plain array fallback
  if (Array.isArray(json)) return json;
  return [];
}

function parseTrelloJSON(json: any): Partial<Task>[] {
  const cards: Partial<Task>[] = [];
  const lists: Record<string, string> = {};
  (json.lists || []).forEach((l: any) => { lists[l.id] = l.name; });

  (json.cards || []).forEach((c: any) => {
    cards.push({
      title: c.name || "Untitled",
      description: c.desc || "",
      status: c.closed ? "done" : "todo",
      date: c.due?.split("T")[0] || "",
      tags: (c.labels || []).map((l: any) => l.name).filter(Boolean),
    });
  });
  return cards;
}

export function DataImport({ onComplete }: { onComplete?: (r: ImportResult) => void }) {
  const { addTask } = useTaskStore();
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);

  const onDrop = useCallback(async (accepted: File[]) => {
    const file = accepted[0];
    if (!file) return;
    setImporting(true);
    setResult(null);

    try {
      const text = await file.text();
      const json = JSON.parse(text);
      let tasks: Partial<Task>[] = [];

      if (json.projects && json.items) tasks = parseTodoistJSON(json);
      else if (json.cards) tasks = parseTrelloJSON(json);
      else tasks = parseTodoistJSON(json); // fallback

      let merged = 0;
      const errors: string[] = [];
      for (const t of tasks) {
        try {
          await addTask(t as any);
          merged++;
        } catch {
          errors.push(t.title || "Unknown");
        }
      }
      const r = { merged, total: tasks.length, errors };
      setResult(r);
      onComplete?.(r);
    } catch {
      setResult({ merged: 0, total: 0, errors: ["Invalid JSON file"] });
    } finally {
      setImporting(false);
    }
  }, [addTask, onComplete]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/json": [".json"] },
    maxFiles: 1,
    disabled: importing,
  });

  return (
    <div className="space-y-4">
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
          isDragActive ? "border-primary bg-primary/5" : "border-white/10 hover:border-primary/30"
        }`}
      >
        <input {...getInputProps()} aria-label="Upload JSON file for import" />
        {importing ? (
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Importing tasks...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <Upload className="h-8 w-8 text-primary/50" />
            <p className="text-sm font-bold">
              {isDragActive ? "Drop file here" : "Import from Todoist or Trello"}
            </p>
            <p className="text-xs text-muted-foreground">
              Drop a <strong>.json</strong> export file
            </p>
          </div>
        )}
      </div>

      {result && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-white/5 border border-white/10">
          {result.errors.length === 0 ? (
            <CheckCircle className="h-5 w-5 text-green-400 shrink-0" />
          ) : (
            <AlertCircle className="h-5 w-5 text-yellow-400 shrink-0" />
          )}
          <div className="flex-1">
            <p className="text-sm font-bold">
              {result.merged} of {result.total} tasks imported
            </p>
            {result.errors.length > 0 && (
              <p className="text-xs text-muted-foreground">{result.errors.length} failed</p>
            )}
          </div>
          <Button variant="ghost" size="sm" onClick={() => setResult(null)} className="rounded-full text-[10px]">
            Dismiss
          </Button>
        </div>
      )}
    </div>
  );
}
