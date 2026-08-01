"use client";
import { useEffect, useRef, useState, useCallback } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useGamificationStore } from "@/stores/gamificationStore";
import { motion, AnimatePresence } from "framer-motion";

const LEVEL_THRESHOLDS = [0, 50, 120, 220, 360, 540, 780, 1100, 1500, 2000];
function getLevel(xp: number) {
  let lvl = 0;
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_THRESHOLDS[i]) { lvl = i; break; }
  }
  return lvl;
}

function BurstRing() {
  const meshRef = useRef<THREE.Mesh>(null!);
  const startRef = useRef(performance.now());

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    const elapsed = (performance.now() - startRef.current) / 1000;
    const s = Math.min(elapsed * 2, 4);
    meshRef.current.scale.set(s, s, s);
    meshRef.current.rotation.x += delta;
    meshRef.current.rotation.y += delta * 1.5;
    const mat = meshRef.current.material as THREE.MeshBasicMaterial;
    mat.opacity = Math.max(0, 1 - elapsed / 1.5);
  });

  return (
    <mesh ref={meshRef}>
      <torusGeometry args={[0.8, 0.04, 16, 48]} />
      <meshBasicMaterial color="#6366f1" transparent opacity={1} />
    </mesh>
  );
}

export function XPLevelUp3D() {
  const xp = useGamificationStore((s) => s.xp);
  const [level, setLevel] = useState(getLevel(xp));
  const [show, setShow] = useState(false);
  const prevXp = useRef(xp);

  useEffect(() => {
    const newLevel = getLevel(xp);
    if (newLevel > level) {
      setLevel(newLevel);
      setShow(true);
      setTimeout(() => setShow(false), 2000);
    }
    prevXp.current = xp;
  }, [xp]);

  return (
    <AnimatePresence>
      {show && (
        <>
          {/* Screen shake overlay */}
          <motion.div
            key="xp-shake"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] pointer-events-none"
            style={{ animation: "shake 0.4s ease-in-out" }}
          />

          {/* 3D badge */}
          <motion.div
            key="xp-badge"
            initial={{ scale: 0, opacity: 0, y: 50 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0, opacity: 0, y: -50 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="fixed top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[101] pointer-events-none"
          >
            <div className="w-32 h-32">
              <Canvas dpr={[0.5, 1]} camera={{ position: [0, 0, 3] }}>
                <BurstRing />
              </Canvas>
            </div>
            <div className="text-center -mt-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-primary">Level Up!</p>
              <p className="text-4xl font-black italic tracking-tighter bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                {level}
              </p>
            </div>
          </motion.div>

          <style>{`
            @keyframes shake {
              0%, 100% { transform: translate(0); }
              20% { transform: translate(-4px, 2px); }
              40% { transform: translate(4px, -2px); }
              60% { transform: translate(-3px, 1px); }
              80% { transform: translate(3px, -1px); }
            }
          `}</style>
        </>
      )}
    </AnimatePresence>
  );
}
