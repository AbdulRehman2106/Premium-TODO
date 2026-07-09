import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";

interface MarkdownPreviewProps {
  content: string;
  className?: string;
}

export function MarkdownPreview({ content, className }: MarkdownPreviewProps) {
  return (
    <div
      className={cn(
        "prose prose-invert prose-sm max-w-none prose-headings:text-foreground prose-a:text-primary prose-code:bg-white/5 prose-code:rounded prose-code:px-1 prose-pre:bg-white/5 prose-pre:border prose-pre:border-white/10 prose-strong:text-foreground prose-ul:list-disc prose-ol:list-decimal",
        className
      )}
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
