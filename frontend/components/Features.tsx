"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { Canvas } from '@react-three/fiber';
import { Environment } from '@react-three/drei';
import { FeatureOrb } from './three/FeatureOrb';
import { Sparkles, Zap, Shield, Globe } from 'lucide-react';

const features = [
  { 
    title: 'Neural Engine', 
    description: 'AI-driven task prioritization that learns from your workflow patterns.',
    icon: Sparkles,
    color: 'from-pink-500 to-purple-600'
  },
  { 
    title: '3D Spatial View', 
    description: 'Visualize your productivity in a zero-gravity immersive workspace.',
    icon: Globe,
    color: 'from-blue-400 to-cyan-500'
  },
  { 
    title: 'Atomic Actions', 
    description: 'Lightning fast commands with Cmd+K integration for instant entry.',
    icon: Zap,
    color: 'from-yellow-400 to-orange-500'
  },
  { 
    title: 'Secure Core', 
    description: 'Enterprise-grade encryption for all your personal and professional data.',
    icon: Shield,
    color: 'from-emerald-400 to-teal-600'
  },
];

export const Features: React.FC = () => {
  return (
    <section className="py-24 relative overflow-hidden bg-transparent" id="features">
      {/* Background Ambient Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="text-center mb-20">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-5xl md:text-6xl font-bold font-display uppercase italic mb-6"
          >
            <span className="text-chrome">Next-Gen</span>
            <span className="ml-4 text-multi-tone text-glow">Capabilities</span>
          </motion.h2>
          <p className="text-gray-400 max-w-2xl mx-auto text-lg">
            Experience the future of productivity with features designed for the next era of digital workspaces.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((f, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -10, scale: 1.02 }}
              className="group p-8 rounded-3xl glass-panel relative overflow-hidden transition-all duration-500 border border-white/5 hover:border-primary/30"
            >
              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform duration-500`}>
                <f.icon className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-3 tracking-tight group-hover:text-primary transition-colors">{f.title}</h3>
              <p className="text-gray-400 leading-relaxed text-sm group-hover:text-gray-300 transition-colors">{f.description}</p>
              
              {/* Corner Glow */}
              <div className="absolute -bottom-10 -right-10 w-24 h-24 bg-primary/20 rounded-full blur-2xl group-hover:bg-primary/40 transition-colors" />
            </motion.div>
          ))}
        </div>
      </div>

      {/* 3D Floating Orbs Canvas */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <Canvas dpr={[0.5, 1]} camera={{ position: [0, 0, 5] }}>
          <React.Suspense fallback={null}>
            <Environment preset="studio" background={false} />
            <FeatureOrb color="#FF0080" index={0} />
            <FeatureOrb color="#00D4FF" index={1} />
            <FeatureOrb color="#FF6B35" index={2} />
            <FeatureOrb color="#00FF88" index={3} />
          </React.Suspense>
        </Canvas>
      </div>
    </section>
  );
};
