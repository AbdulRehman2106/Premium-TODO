"use client";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Sparkles, Brain, Lightbulb } from "lucide-react";
import { useAuthStore } from "@/stores/authStore";
import { API_URL } from "@/lib/config";
import { motion, AnimatePresence } from "framer-motion";

interface Digest { digest: string; suggestion: string | null; }

export function DailyDigest() {
  const { token } = useAuthStore();
  const [data, setData] = useState<Digest | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) { setLoading(false); return; }
    fetch(`${API_URL}/ai/daily-digest`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.ok ? r.json() : null)
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token]);

  if (loading || !data) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-6"
    >
      <Card className="rounded-2xl border-white/10 bg-gradient-to-r from-primary/5 via-primary/10 to-accent/5 p-5 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl" />
        <div className="flex items-start gap-4 relative z-10">
          <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
            <Brain className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-primary">Daily Neural Digest</span>
            </div>
            <p className="text-sm text-foreground/80">{data.digest}</p>
            {data.suggestion && (
              <div className="flex items-start gap-2 pt-1">
                <Lightbulb className="h-4 w-4 text-yellow-400 shrink-0 mt-0.5" />
                <p className="text-xs text-muted-foreground italic">{data.suggestion}</p>
              </div>
            )}
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
