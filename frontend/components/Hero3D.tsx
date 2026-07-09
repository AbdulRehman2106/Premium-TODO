"use client";

import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Suspense, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Hero3DContent } from './three/Hero3DContent';

export const Hero3D: React.FC = () => {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  useEffect(() => {
    setIsLoggedIn(!!(localStorage.getItem("neural_token") || localStorage.getItem("neural_guest") === "true"));
  }, []);

  return (
    <section className="relative h-[110vh] w-full overflow-hidden bg-background">
      {/* 3D Canvas */}
      <div className="absolute inset-0">
        <Canvas dpr={[1, 2]}>
          <Suspense fallback={null}>
            <Hero3DContent />
          </Suspense>
          <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.5} enableDamping={true} dampingFactor={0.05} />
        </Canvas>
      </div>

      {/* Hero Overlay */}
      <div className="relative z-10 flex flex-col items-center justify-center h-full text-center px-6 pointer-events-none pt-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="mb-6 px-6 py-2 rounded-full glass-panel border border-white/10 text-primary text-xs font-bold uppercase tracking-[0.3em]"
        >
          Adaptive 3D Productivity
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 1 }}
          className="text-6xl md:text-9xl font-bold font-display uppercase italic mb-8 leading-[1.1]"
        >
          <span className="text-chrome block">Master Your</span>
          <span className="text-multi-tone text-glow block mt-2 drop-shadow-[0_0_30px_rgba(255,0,128,0.3)]">Momentum</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 1 }}
          className="text-gray-400 max-w-2xl text-lg md:text-xl mb-12 leading-relaxed font-medium"
        >
          Stop tracking time. Start building flow. The world's first AI-augmented 3D workspace designed to synchronize with your cognitive rhythm.
        </motion.p>

        <div className="flex flex-col md:flex-row gap-6 pointer-events-auto">
          <motion.button
            onClick={() => router.push(isLoggedIn ? '/dashboard' : '/signup')}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="glow-button px-16 py-6 rounded-full font-black uppercase tracking-[0.2em] text-sm text-black transition-all hover:opacity-100"
            style={{
              '--btn-gradient': 'var(--gradient-text)',
              background: 'var(--btn-gradient)',
            } as React.CSSProperties}
          >
            Launch Workspace
          </motion.button>
        </div>
      </div>

      {/* Decorative Bottom Gradient */}
      <div className="absolute bottom-0 left-0 w-full h-64 bg-gradient-to-t from-background to-transparent z-20 pointer-events-none" />
    </section>
  );
};
