"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Command, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Search, Plus, Bell, Settings, HelpCircle, Sparkles, Slash } from "lucide-react";

const SHORTCUTS = [
  { key: "⌘K / Ctrl+K", desc: "Command Palette", icon: Search },
  { key: "⌘N / Ctrl+N", desc: "New Task", icon: Plus },
  { key: "⌘B / Ctrl+B", desc: "Toggle Sidebar", icon: ArrowLeft },
  { key: "⌘D / Ctrl+D", desc: "Dashboard", icon: Sparkles },
  { key: "⌘,", desc: "Settings", icon: Settings },
  { key: "⌘/", desc: "Keyboard Shortcuts", icon: HelpCircle },
  { key: "?", desc: "This Menu", icon: Slash },
  { key: "↑↓", desc: "Navigate List Items", icon: ArrowUp },
  { key: "Enter", desc: "Select / Open", icon: ArrowRight },
  { key: "Esc", desc: "Close Modal / Back", icon: X },
  { key: "⌘I / Ctrl+I", desc: "Inbox / Notifications", icon: Bell },
];

export function ShortcutsSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[300] flex items-center justify-center bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-background/95 backdrop-blur-2xl border border-white/10 rounded-3xl p-8 w-full max-w-lg shadow-2xl"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <Command className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-bold">Keyboard Shortcuts</h2>
              </div>
              <button onClick={onClose} className="p-1.5 hover:bg-white/10 rounded-lg">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1">
              {SHORTCUTS.map((s) => (
                <div key={s.key} className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors">
                  <div className="flex items-center gap-3">
                    <s.icon className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm">{s.desc}</span>
                  </div>
                  <kbd className="px-3 py-1 rounded-lg bg-white/10 border border-white/10 text-[10px] font-bold font-mono tracking-wider">
                    {s.key}
                  </kbd>
                </div>
              ))}
            </div>

            <p className="text-center text-[10px] text-muted-foreground mt-6">
              Press <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-[10px] font-mono">?</kbd> anytime to open this menu
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── Global hook for ? key ───
export function useShortcutsSheet() {
  const [open, setOpen] = useState(false);

  const handleKey = (e: KeyboardEvent) => {
    if (e.key === "/" && !e.metaKey && !e.ctrlKey && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
      e.preventDefault();
      setOpen(true);
    }
    if (e.key === "Escape" && open) setOpen(false);
  };

  if (typeof window !== "undefined") {
    // Safe to add listener
  }

  return { open, setOpen, handleKey };
}
