"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTaskStore } from "@/stores/taskStore";
import { useAuthStore } from "@/stores/authStore";
import { Button } from "@/components/ui/button";
import { Database, Loader2, CheckCircle, X } from "lucide-react";

export const GuestMergePrompt = () => {
  const [visible, setVisible] = useState(false);
  const [merging, setMerging] = useState(false);
  const [done, setDone] = useState(false);
  const [result, setResult] = useState("");
  const { getGuestTaskCount, mergeGuestTasks, clearGuestTasks } = useTaskStore();
  const { token, isGuest } = useAuthStore();

  const count = getGuestTaskCount();

  useEffect(() => {
    if (token && !isGuest && count > 0 && !done) {
      setVisible(true);
    }
  }, [token, isGuest, count, done]);

  const handleMerge = async () => {
    setMerging(true);
    if (!token) {
      setMerging(false);
      setResult("Session expired. Please log in again.");
      setDone(true);
      return;
    }
    try {
      const res = await mergeGuestTasks(token);
      setResult(`Merged ${res.merged}/${res.total} tasks`);
      setDone(true);
      setTimeout(() => setVisible(false), 2500);
    } catch {
      setResult("Merge failed. Please try again.");
      setDone(true);
    } finally {
      setMerging(false);
    }
  };

  const handleDiscard = () => {
    clearGuestTasks();
    setDone(true);
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 50, scale: 0.95 }}
          className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[200]"
        >
          <div className="bg-background/95 backdrop-blur-2xl border border-primary/20 rounded-2xl p-6 shadow-2xl shadow-primary/10 min-w-[360px]">
            {done ? (
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-green-400" />
                <p className="text-sm font-bold">{result || "Guest data cleared"}</p>
              </div>
            ) : (
              <>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                      <Database className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-bold">Guest Data Found</p>
                      <p className="text-xs text-muted-foreground">{count} task{count > 1 ? "s" : ""} saved locally</p>
                    </div>
                  </div>
                  <button onClick={handleDiscard} className="text-gray-500 hover:text-white">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex gap-3">
                  <Button onClick={handleMerge} disabled={merging} className="rounded-full text-[10px] font-bold uppercase tracking-widest bg-gradient-to-r from-primary to-secondary flex-1">
                    {merging ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                    Merge to Account
                  </Button>
                  <Button onClick={handleDiscard} variant="outline" className="rounded-full text-[10px] font-bold uppercase tracking-widest border-white/10">
                    Discard
                  </Button>
                </div>
              </>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
