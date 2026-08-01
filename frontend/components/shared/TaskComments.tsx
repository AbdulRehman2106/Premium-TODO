"use client";
import { useState, useEffect } from "react";
import { MessageSquare, Send, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";

interface Comment { id: string; content: string; user_id: string; created_at: string; }

export function TaskComments({ taskId, open }: { taskId: string; open: boolean }) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(false);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const userId = useAuthStore((s) => s.user?.id);

  useEffect(() => {
    if (!open || !taskId) return;
    setLoading(true);
    apiFetch(`/tasks/${taskId}/comments`)
      .then((r) => r.ok ? r.json() : [])
      .then(setComments)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [taskId, open]);

  const add = async () => {
    if (!text.trim()) return;
    setSending(true);
    try {
      const res = await apiFetch(`/tasks/${taskId}/comments?content=${encodeURIComponent(text.trim())}`, { method: "POST" });
      if (res.ok) {
        const c = await res.json();
        setComments((prev) => [...prev, c]);
        setText("");
      }
    } catch {} finally { setSending(false); }
  };

  const del = async (commentId: string) => {
    try {
      await apiFetch(`/tasks/${taskId}/comments/${commentId}`, { method: "DELETE" });
      setComments((prev) => prev.filter((c) => c.id !== commentId));
    } catch {}
  };

  if (!open) return null;

  return (
    <div className="mt-4 border-t border-white/10 pt-4 space-y-3">
      <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
        <MessageSquare className="h-3 w-3" /> Comments ({comments.length})
      </div>

      {loading ? (
        <div className="flex justify-center py-4"><Loader2 className="h-4 w-4 animate-spin text-primary" /></div>
      ) : (
        <div className="space-y-2 max-h-[200px] overflow-y-auto">
          {comments.length === 0 && (
            <p className="text-xs text-muted-foreground/50 text-center py-2">No comments yet</p>
          )}
          {comments.map((c) => (
            <div key={c.id} className="flex items-start gap-2 bg-white/5 rounded-xl px-3 py-2 group">
              <div className="flex-1 min-w-0">
                <p className="text-xs">{c.content}</p>
                <span className="text-[9px] text-muted-foreground/50">{new Date(c.created_at).toLocaleString()}</span>
              </div>
              {String(userId) === c.user_id && (
                <button onClick={() => del(c.id)} className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:text-red-400">
                  <Trash2 className="h-3 w-3" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-2">
        <Input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a comment..."
          className="bg-white/5 border-white/10 rounded-xl text-xs h-9"
          onKeyDown={(e) => e.key === "Enter" && add()}
        />
        <Button size="sm" onClick={add} disabled={sending || !text.trim()} className="rounded-full h-9 w-9 p-0">
          {sending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Send className="h-3 w-3" />}
        </Button>
      </div>
    </div>
  );
}
