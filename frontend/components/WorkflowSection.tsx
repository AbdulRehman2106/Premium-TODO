"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { MousePointer2, Type, LayoutDashboard } from 'lucide-react';

const steps = [
  {
    title: 'Capture Instantly',
    desc: 'Use NLP to type your thoughts. Our AI engine parses intent, priority, and context in milliseconds.',
    icon: Type,
    color: 'from-blue-500 to-cyan-400'
  },
  {
    title: 'Visualize in 3D',
    desc: 'Watch your tasks come alive as floating cards. Switch between Grid, Orbit, and Floating modes.',
    icon: LayoutDashboard,
    color: 'from-purple-500 to-pink-500'
  },
  {
    title: 'Focus & Execute',
    desc: 'Select tasks to bring them to the center of your workspace. Eliminate distraction with immersive focus.',
    icon: MousePointer2,
    color: 'from-orange-500 to-red-500'
  }
];

export const WorkflowSection: React.FC = () => {
  return (
    <section className="py-24 relative px-8 bg-transparent">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-20">
          <h2 className="text-4xl md:text-5xl font-bold font-display uppercase italic">
            <span className="text-chrome">The</span>
            <span className="ml-3 text-multi-tone text-glow">Process</span>
          </h2>
          <p className="text-gray-500 mt-4 tracking-widest uppercase text-xs font-bold">Synchronize // Visualize // Execute</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-16 relative">
          {/* Connecting Line */}
          <div className="hidden md:block absolute top-1/2 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-y-1/2" />

          {steps.map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.2 }}
              className="relative z-10 text-center group"
            >
              <div className="flex justify-center mb-8">
                <div className={`w-20 h-20 rounded-3xl bg-gradient-to-br ${s.color} p-[1px] shadow-2xl group-hover:rotate-12 transition-transform duration-500`}>
                  <div className="w-full h-full rounded-3xl bg-gray-950 flex items-center justify-center">
                    <s.icon className="w-8 h-8 text-white" />
                  </div>
                </div>
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">{s.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed max-w-xs mx-auto group-hover:text-gray-300 transition-colors">
                {s.desc}
              </p>
              <div className="mt-8 text-5xl font-black text-white/5 group-hover:text-primary/10 transition-colors">
                0{i + 1}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
