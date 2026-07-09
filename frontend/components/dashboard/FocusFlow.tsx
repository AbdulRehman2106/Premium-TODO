"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Maximize2, Minimize2, Sparkles, Brain } from 'lucide-react';

export const FocusFlow = () => {
  const [isActive, setIsOpen] = useState(false);
  const [timer, setTimer] = useState(25 * 60);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isActive && timer > 0) {
      interval = setInterval(() => setTimer(t => t - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [isActive, timer]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed bottom-8 right-8 z-[100]">
      <motion.button
        onClick={() => setIsOpen(!isActive)}
        className="w-14 h-14 rounded-full bg-primary flex items-center justify-center text-black shadow-2xl shadow-primary/40 hover:scale-110 transition-transform"
        whileHover={{ rotate: 15 }}
      >
        <Brain className="w-6 h-6" />
      </motion.button>

      <AnimatePresence>
        {isActive && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="absolute bottom-20 right-0 w-80 glass p-8 rounded-[40px] border border-primary/20 shadow-[0_0_50px_rgba(0,238,255,0.1)] text-center"
          >
            <div className="mb-6 flex justify-center">
                <Sparkles className="w-8 h-8 text-primary animate-pulse" />
            </div>
            <h3 className="text-sm font-black uppercase tracking-[0.3em] text-primary mb-2">Deep Work Active</h3>
            <div className="text-6xl font-display font-black text-white mb-8 tracking-tighter">
              {formatTime(timer)}
            </div>
            <p className="text-xs text-gray-400 mb-8 uppercase tracking-widest font-bold">Synchronizing Cognitive Rhythm...</p>
            
            <button 
              onClick={() => setIsOpen(false)}
              className="w-full py-4 rounded-2xl bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-[0.2em] hover:bg-white/10 transition-all"
            >
              Exit Flow
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
