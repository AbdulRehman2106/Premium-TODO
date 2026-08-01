"use client";
import { useState, useCallback } from "react";
import { API_URL } from "@/lib/config";
import { useAuthStore } from "@/stores/authStore";
import { Sparkles, Loader2, ArrowUp, GripVertical } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useTaskStore } from "@/stores/taskStore";

interface ScoredTask {
  id: string;
  title: string;
  priority: string;
  date: string;
  status: string;
  urgency_score: number;
}

export function PrioritizationPanel() {
  const token = useAuthStore((s) => s.token);
  const { tasks } = useTaskStore();
  const [scored, setScored] = useState<ScoredTask[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [tip, setTip] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  const run = useCallback(async () => {
    if (!token || tasks.length === 0) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/ai/prioritize`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setScored(data.tasks);
        setTip(data.tip);
      }
    } catch {} finally {
      setLoading(false);
    }
  }, [token, tasks.length]);

  const toggle = () => {
    if (!open) run();
    setOpen(!open);
  };

  const urgencyColor = (s: number) => {
    if (s >= 8) return "text-red-400";
    if (s >= 5) return "text-yellow-400";
    return "text-green-400";
  };

  return (
    <div className="mb-4">
      <button
        onClick={toggle}
        className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors"
        aria-label="Toggle AI prioritization"
      >
        <Sparkles className="h-3 w-3" />
        AI Prioritize
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-3 p-4 rounded-2xl border border-white/10 bg-gradient-to-br from-white/5 to-white/[0.02]">
              {loading ? (
                <div className="flex items-center gap-3 py-4">
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                  <span className="text-xs text-muted-foreground">Analyzing tasks...</span>
                </div>
              ) : scored ? (
                <div className="space-y-2">
                  {tip && (
                    <div className="flex items-start gap-2 pb-3 border-b border-white/10 mb-3">
                      <Sparkles className="h-3 w-3 text-primary shrink-0 mt-0.5" />
                      <p className="text-xs italic text-muted-foreground">{tip}</p>
                    </div>
                  )}
                  {scored.slice(0, 10).map((s, i) => (
                    <div key={s.id} className="flex items-center gap-3 py-1.5">
                      <span className="text-[9px] font-bold text-muted-foreground/30 w-4">{i + 1}</span>
                      <GripVertical className="h-3 w-3 text-muted-foreground/20" />
                      <span className="flex-1 text-xs truncate">{s.title}</span>
                      <span className={`text-[10px] font-bold ${urgencyColor(s.urgency_score)}`}>
                        {s.urgency_score}/10
                      </span>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
