"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Mail, Globe, MessageSquare } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="py-20 relative overflow-hidden border-t border-white/5 bg-transparent">
      <div className="max-w-7xl mx-auto px-8 grid grid-cols-1 md:grid-cols-4 gap-12 relative z-10">
        <div className="col-span-1 md:col-span-2 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
              <Sparkles className="text-white w-6 h-6" />
            </div>
            <h2 className="text-2xl font-bold font-display uppercase italic tracking-tighter">
              <span className="text-chrome">Premium</span>
              <span className="ml-2 text-multi-tone">TODO</span>
            </h2>
          </div>
          <p className="text-gray-400 max-w-sm leading-relaxed">
            The next generation of productivity tools. Built for creators, engineered with AI, and visualized in immersive 3D space.
          </p>
          <div className="flex gap-4">
            {[Mail, Globe, MessageSquare].map((Icon, i) => (
              <motion.button
                key={i}
                whileHover={{ y: -5, color: 'var(--primary)' }}
                className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 transition-colors cursor-pointer"
                aria-label={`Social link ${i + 1}`}
              >
                <Icon className="w-5 h-5" />
              </motion.button>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-white">Platform</h3>
          <ul className="space-y-4 text-gray-400 text-sm">
            {['3D Workspace', 'AI Assistant', 'Neural Engine', 'Cloud Sync'].map((item) => (
              <li key={item}><a href="#" className="hover:text-primary transition-colors">{item}</a></li>
            ))}
          </ul>
        </div>

        <div className="space-y-6">
          <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-white">Company</h3>
          <ul className="space-y-4 text-gray-400 text-sm">
            {['About Us', 'Documentation', 'Privacy Policy', 'Terms of Service'].map((item) => (
              <li key={item}><a href="#" className="hover:text-primary transition-colors">{item}</a></li>
            ))}
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 mt-20 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest">
        <span>© 2026 Premium TODO // All Rights Reserved</span>
        <span>Built by Intelligence // Powered by 3D Core</span>
      </div>

      {/* Decorative Blur */}
      <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-primary/10 rounded-full blur-[100px]" />
    </footer>
  );
};
