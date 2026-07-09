"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { XCircle, CheckCircle2, ArrowRight } from 'lucide-react';

export const DifferenceSection: React.FC = () => {
  return (
    <section className="py-24 relative overflow-hidden bg-transparent">
      <div className="max-w-7xl mx-auto px-8 relative z-10">
        <div className="text-center mb-20">
          <h2 className="text-4xl md:text-6xl font-bold font-display uppercase italic">
            <span className="text-chrome">The 3D</span>
            <span className="ml-4 text-multi-tone text-glow">Difference</span>
          </h2>
          <p className="text-gray-400 mt-4 max-w-2xl mx-auto">
            Traditional task managers are flat and static. We bring depth, physics, and spatial intelligence to your workflow.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          {/* Traditional Way */}
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            className="p-8 rounded-3xl border border-white/5 bg-white/[0.02] relative group overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <XCircle className="w-24 h-24 text-red-500" />
            </div>
            <h3 className="text-2xl font-bold text-gray-500 mb-6 uppercase tracking-widest">Legacy Systems</h3>
            <ul className="space-y-6">
              {[
                'Flat 2D List Interfaces',
                'Manual Static Prioritization',
                'Fragmented Context',
                'Zero Visual Momentum'
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-4 text-gray-600 line-through">
                  <XCircle className="w-5 h-5 flex-shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* 3D Way */}
          <motion.div 
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            className="p-8 rounded-3xl border border-primary/20 bg-primary/5 relative group overflow-hidden shadow-[0_0_50px_rgba(0,238,255,0.1)]"
          >
            <div className="absolute top-0 right-0 p-4 opacity-20">
              <CheckCircle2 className="w-24 h-24 text-primary" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-6 uppercase tracking-widest flex items-center gap-3">
              <span className="text-primary">3D Spatial Core</span>
              <span className="px-2 py-0.5 rounded bg-primary text-[10px] text-black font-black">ACTIVE</span>
            </h3>
            <ul className="space-y-6">
              {[
                'Immersive Zero-G Workspace',
                'AI-Driven Neural Sort',
                'Cinematic Task Physics',
                'Dynamic Visual Momentum'
              ].map((item, i) => (
                <motion.li 
                  key={i} 
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 + i * 0.1 }}
                  className="flex items-center gap-4 text-white font-medium"
                >
                  <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0" />
                  <span>{item}</span>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
