"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, X, Send, Bot } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ChatSidebar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-8 right-8 z-[200] h-16 w-16 bg-primary rounded-full flex items-center justify-center neon-shadow hover:scale-110 active:scale-95 transition-all group"
      >
        <MessageSquare className="h-6 w-6 text-white group-hover:rotate-12 transition-transform" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, x: 100, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 100, scale: 0.9 }}
            className="fixed bottom-32 right-8 z-[200] w-80 glass rounded-[2rem] border-primary/20 overflow-hidden shadow-2xl"
          >
            <div className="bg-primary p-6 flex items-center justify-between">
              <div className="flex items-center gap-3 text-white">
                <Bot className="h-6 w-6" />
                <span className="font-bold uppercase text-[10px] tracking-widest">Neural Assistant</span>
              </div>
              <button onClick={() => setIsOpen(false)}>
                <X className="h-5 w-5 text-white/50 hover:text-white transition-colors" />
              </button>
            </div>

            <div className="h-64 p-6 overflow-y-auto scrollbar-hide text-sm space-y-4">
              <div className="bg-muted/20 p-4 rounded-2xl rounded-tl-none">
                Hello! I am your 3D neural core assistant. How can I optimize your momentum today?
              </div>
            </div>

            <div className="p-6 border-t border-white/5 flex gap-2">
              <Input 
                placeholder="Ask Neural core..." 
                className="bg-muted/10 border-white/10 rounded-full h-10 text-xs"
              />
              <Button size="icon" className="rounded-full h-10 w-10 shrink-0">
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
