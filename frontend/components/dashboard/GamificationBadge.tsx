"use client";

import { useEffect, useState, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Flame, Zap } from "lucide-react";
import { Canvas } from "@react-three/fiber";
import { useGamificationStore } from "@/stores/gamificationStore";
import { GamificationBadge3D } from "@/components/three/GamificationBadge3D";

const XP_PER_LEVEL = 100;

function getLevel(xp: number): number {
  return Math.floor(xp / XP_PER_LEVEL) + 1;
}

function getLevelProgress(xp: number): number {
  return (xp % XP_PER_LEVEL) / XP_PER_LEVEL;
}

export const GamificationBadge = () => {
  const { xp, streak } = useGamificationStore();
  const level = getLevel(xp);
  const progress = getLevelProgress(xp);
  const [showXpToast, setShowXpToast] = useState(false);
  const [prevXp, setPrevXp] = useState(xp);

  // Detect XP increase to show toast
  useEffect(() => {
    if (xp > prevXp) {
      const gained = xp - prevXp;
      setShowXpToast(true);
      const timer = setTimeout(() => setShowXpToast(false), 2000);
      setPrevXp(xp);
      return () => clearTimeout(timer);
    }
  }, [xp, prevXp]);

  return (
    <div className="relative">
      <div className="flex items-center gap-3 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 backdrop-blur-md shadow-lg">
        {/* 3D Badge */}
        <div className="h-16 w-16 inline-block shrink-0">
          <Canvas
            camera={{ position: [0, 0, 3.5], fov: 45 }}
            dpr={[1, 1.5]}
            gl={{ alpha: true, antialias: true }}
          >
            <Suspense fallback={null}>
              <GamificationBadge3D level={level} points={xp} />
            </Suspense>
          </Canvas>
        </div>

        {/* Level */}
        <div className="flex items-center gap-1.5">
          <Zap className="h-4 w-4 text-yellow-400" />
          <span className="text-xs font-bold text-yellow-300">Lv.{level}</span>
        </div>

        {/* XP Bar */}
        <div className="w-20 h-2 bg-white/10 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full"
            initial={{ width: `${((prevXp - 10) % XP_PER_LEVEL) / XP_PER_LEVEL * 100}%` }}
            animate={{ width: `${progress * 100}%` }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          />
        </div>

        {/* Streak */}
        <div className="flex items-center gap-1">
          <Flame className={`h-4 w-4 ${streak > 0 ? "text-orange-400" : "text-gray-500"}`} />
          <span className="text-xs font-bold text-orange-300">{streak}</span>
        </div>
      </div>

      {/* +XP Toast */}
      <AnimatePresence>
        {showXpToast && (
          <motion.div
            className="absolute -top-8 left-1/2 -translate-x-1/2 pointer-events-none"
            initial={{ opacity: 0, y: 10, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.8 }}
            transition={{ duration: 0.3 }}
          >
            <span className="text-xs font-bold text-yellow-400 bg-black/60 px-2 py-0.5 rounded-full whitespace-nowrap">
              +{xp - (prevXp > xp ? prevXp : prevXp - 10)} XP
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
