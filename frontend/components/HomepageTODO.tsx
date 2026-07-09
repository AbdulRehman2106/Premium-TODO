"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Terminal, Cpu, CheckCircle2 } from 'lucide-react';

const TODO_EXAMPLES = [
  "Initialize neural core...",
  "Syncing 3D workspace nodes...",
  "Applying metallic textures...",
  "Next-gen TODO active."
];

export const HomepageTODO: React.FC = () => {
  const [textIndex, setTextIndex] = useState(0);
  const [displayText, setDisplayText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const currentFullText = TODO_EXAMPLES[textIndex];
    const speed = isDeleting ? 50 : 100;

    const timeout = setTimeout(() => {
      if (!isDeleting && displayText === currentFullText) {
        setTimeout(() => setIsDeleting(true), 2000);
      } else if (isDeleting && displayText === '') {
        setIsDeleting(false);
        setTextIndex((prev) => (prev + 1) % TODO_EXAMPLES.length);
      } else {
        setDisplayText(currentFullText.substring(0, isDeleting ? displayText.length - 1 : displayText.length + 1));
      }
    }, speed);

    return () => clearTimeout(timeout);
  }, [displayText, isDeleting, textIndex]);

  return (
    <section className="py-20 relative px-6 overflow-hidden">
      <div className="max-w-4xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          
          {/* AI Terminal / TODO Showcase */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            className="glass-panel p-6 rounded-3xl border border-white/10 relative shadow-2xl overflow-hidden group"
          >
            <div className="flex items-center gap-2 mb-4 px-2">
              <div className="w-3 h-3 rounded-full bg-red-500/50" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
              <div className="w-3 h-3 rounded-full bg-emerald-500/50" />
              <div className="ml-auto flex items-center gap-2 text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                <Terminal className="w-3 h-3" />
                <span>AI_Terminal_v1.0</span>
              </div>
            </div>
            
            <div className="bg-black/40 rounded-xl p-6 h-48 font-mono relative overflow-hidden">
              <div className="flex items-center gap-3 text-primary mb-2">
                <Sparkles className="w-4 h-4 animate-pulse" />
                <span className="text-xs">AI Assistant:</span>
              </div>
              <div className="text-lg text-white leading-relaxed">
                {displayText}
                <motion.span 
                  animate={{ opacity: [0, 1, 0] }}
                  transition={{ repeat: Infinity, duration: 0.8 }}
                  className="inline-block w-2 h-5 bg-primary ml-1 translate-y-1"
                />
              </div>

              {/* Animated Floating Bubbles */}
              <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-20">
                {[...Array(5)].map((_, i) => (
                  <motion.div
                    key={i}
                    animate={{ 
                      y: [0, -100], 
                      x: [Math.random() * 20, Math.random() * -20],
                      opacity: [0, 1, 0] 
                    }}
                    transition={{ repeat: Infinity, duration: 3 + i, delay: i * 0.5 }}
                    className="absolute bottom-0 w-1 h-1 bg-white rounded-full"
                    style={{ left: `${20 * i}%` }}
                  />
                ))}
              </div>
            </div>

            <div className="mt-6 space-y-3">
              {[
                { label: '3D Mesh Processing', val: 94 },
                { label: 'Neural Weight Update', val: 100 },
              ].map((stat, i) => (
                <div key={i} className="space-y-1">
                  <div className="flex justify-between text-[10px] font-bold text-gray-500 uppercase">
                    <span>{stat.label}</span>
                    <span>{stat.val}%</span>
                  </div>
                  <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      whileInView={{ width: `${stat.val}%` }}
                      transition={{ duration: 1.5, delay: 0.5 + i * 0.2 }}
                      className="h-full bg-gradient-to-r from-primary to-secondary"
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Text Content */}
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-widest"
            >
              <Cpu className="w-4 h-4" />
              Intelligence Embedded
            </motion.div>
            <h3 className="text-4xl font-bold text-white leading-tight">
              Manage Tasks with <span className="text-multi-tone text-glow">Spatial Intelligence</span>
            </h3>
            <p className="text-gray-400 leading-relaxed">
              Don't just list your tasks—visualize them. Our AI-driven 3D core organizes your life into an immersive experience that reacts to your priority and momentum.
            </p>
            <ul className="space-y-3">
              {['Dynamic 3D Card Physics', 'Real-time NLP Parsing', 'Multi-Theme Ecosystem'].map((item, i) => (
                <motion.li 
                  key={i}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + i * 0.1 }}
                  className="flex items-center gap-3 text-gray-300 font-medium"
                >
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  {item}
                </motion.li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};
