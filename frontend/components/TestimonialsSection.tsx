"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { Quote } from 'lucide-react';

const TESTIMONIALS = [
  {
    name: "Alex Rivera",
    role: "Product Architect @ TechFlow",
    text: "The 3D visualization changed how I view my sprint. It's not just a list anymore; it's a living environment.",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Alex"
  },
  {
    name: "Sarah Chen",
    role: "Creative Director",
    text: "Cinematic, fluid, and incredibly fast. The AI parsing is the best I've ever used. Truly next-gen.",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah"
  },
  {
    name: "Marcus Thorne",
    role: "Founder, Momentum Labs",
    text: "I've tried every TODO app on the market. Nothing comes close to the spatial intelligence of this platform.",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Marcus"
  }
];

export const TestimonialsSection: React.FC = () => {
  return (
    <section className="py-24 relative overflow-hidden bg-transparent">
      <div className="max-w-7xl mx-auto px-8">
        <div className="text-center mb-20">
          <h2 className="text-4xl md:text-6xl font-bold font-display uppercase italic">
            <span className="text-chrome">User</span>
            <span className="ml-4 text-multi-tone text-glow">Feedback</span>
          </h2>
          <p className="text-gray-500 mt-4 tracking-widest uppercase text-xs font-bold">Trusted by the best creators</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="p-8 rounded-3xl glass-panel border border-white/5 relative group"
            >
              <div className="absolute top-6 right-8 opacity-10 group-hover:opacity-30 transition-opacity">
                <Quote className="w-12 h-12 text-primary" />
              </div>
              <p className="text-gray-300 leading-relaxed mb-8 relative z-10 text-lg italic">
                "{t.text}"
              </p>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-primary/20 bg-white/5">
                  <img src={t.avatar} alt={t.name} className="w-full h-full object-cover" />
                </div>
                <div>
                  <h4 className="text-white font-bold tracking-tight">{t.name}</h4>
                  <p className="text-gray-500 text-xs uppercase font-bold tracking-wider">{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
