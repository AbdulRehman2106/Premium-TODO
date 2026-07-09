"use client";

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, Users, Rocket, BrainCircuit } from 'lucide-react';

const stats = [
  { label: 'Neural Nodes', val: 2400, icon: BrainCircuit, color: 'text-primary' },
  { label: 'Tasks Synced', val: 1000000, icon: Rocket, color: 'text-secondary' },
  { label: 'Global Users', val: 50000, icon: Users, color: 'text-accent' },
  { label: 'Uptime Rate', val: 99.9, icon: BarChart3, color: 'text-blue-400' },
];

const Counter = ({ value, label }: { value: number, label: string }) => {
  const [count, setCount] = useState(0);
  
  useEffect(() => {
    const duration = 2000;
    const startTime = Date.now();
    const timer = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      setCount(Math.floor(progress * value));
      if (progress === 1) clearInterval(timer);
    }, 20);
    return () => clearInterval(timer);
  }, [value]);

  return <>{count}{label.includes('Rate') ? '%' : label.includes('Synced') ? '+' : ''}</>;
};

export const StatsSection: React.FC = () => {
  return (
    <section className="py-24 relative overflow-hidden bg-white/[0.02]">
      <div className="max-w-7xl mx-auto px-8 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-12">
          {stats.map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -5 }}
              className="text-center space-y-4 group"
            >
              <div className="flex justify-center">
                <div className={`w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center transition-all duration-500 group-hover:scale-110 group-hover:border-primary/50 shadow-neon`}>
                  <s.icon className={`w-7 h-7 ${s.color}`} />
                </div>
              </div>
              <div className="space-y-1">
                <h4 className="text-4xl md:text-5xl font-bold font-display tracking-tighter text-white">
                  <Counter value={s.val} label={s.label} />
                </h4>
                <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-gray-500 group-hover:text-primary transition-colors">
                  {s.label}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
