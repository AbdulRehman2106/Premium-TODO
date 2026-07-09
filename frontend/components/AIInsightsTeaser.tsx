"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { Bot, Lightbulb } from 'lucide-react';

export const AIInsightsTeaser: React.FC = () => {
  return (
    <section className="py-20 px-8">
      <div className="max-w-2xl mx-auto glass-panel p-8 rounded-3xl border border-primary/20 relative">
        <motion.div 
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ repeat: Infinity, duration: 3 }}
          className="absolute -top-4 -right-4 w-12 h-12 rounded-full bg-primary/20 blur-xl"
        />
        
        <div className="flex gap-6 items-start">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shrink-0 shadow-lg shadow-primary/20">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-widest">
              <Lightbulb className="w-4 h-4" />
              <span>AI Insight Available</span>
            </div>
            <h3 className="text-xl font-bold text-white">Your morning productivity spike detected.</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Based on your workflow patterns, we suggest tackling the "3D Workspace Refinement" task first while your focus is highest.
            </p>
            <button className="text-xs font-bold uppercase tracking-widest text-primary hover:text-white transition-colors">
              Apply Suggestion →
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
