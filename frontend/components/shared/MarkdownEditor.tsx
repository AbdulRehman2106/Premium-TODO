"use client";

import React, { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { MarkdownPreview } from "./MarkdownPreview";
import { cn } from "@/lib/utils";
import { Eye, Edit3 } from "lucide-react";

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  minHeight?: string;
}

export function MarkdownEditor({
  value,
  onChange,
  placeholder = "Write in markdown...",
  className,
  minHeight = "120px",
}: MarkdownEditorProps) {
  const [preview, setPreview] = useState(false);

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center gap-2 border-b border-white/5 pb-2">
        <button
          type="button"
          onClick={() => setPreview(false)}
          className={cn(
            "text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full transition-all",
            !preview
              ? "bg-primary/20 text-primary"
              : "opacity-40 hover:opacity-70"
          )}
        >
          <Edit3 className="w-3 h-3 inline mr-1" />
          Edit
        </button>
        <button
          type="button"
          onClick={() => setPreview(true)}
          className={cn(
            "text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full transition-all",
            preview
              ? "bg-primary/20 text-primary"
              : "opacity-40 hover:opacity-70"
          )}
        >
          <Eye className="w-3 h-3 inline mr-1" />
          Preview
        </button>
      </div>

      {preview ? (
        <div
          className="bg-white/5 border border-white/10 rounded-xl p-4 overflow-auto"
          style={{ minHeight }}
        >
          {value ? (
            <MarkdownPreview content={value} />
          ) : (
            <p className="text-muted-foreground text-sm italic opacity-50">
              Nothing to preview
            </p>
          )}
        </div>
      ) : (
        <Textarea
          placeholder={placeholder}
          className={cn(
            "min-h-[120px] bg-white/5 border-white/10 rounded-xl font-mono text-sm",
            "focus-visible:ring-primary/30"
          )}
          style={{ minHeight }}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </div>
  );
}
