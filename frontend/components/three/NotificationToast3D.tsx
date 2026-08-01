"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { motion, AnimatePresence } from "framer-motion";
import { wsClient } from "@/lib/websocket";
import { useAuthStore } from "@/stores/authStore";

function FloatingCube() {
  const meshRef = useRef<THREE.Mesh>(null!);
  const startRef = useRef(performance.now());

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    const elapsed = (performance.now() - startRef.current) / 1000;
    if (elapsed > 2.5 && meshRef.current.parent) {
      // fade out
      const mat = meshRef.current.material as THREE.MeshStandardMaterial;
      mat.opacity = Math.max(0, 1 - (elapsed - 2.5) / 1);
    }
    meshRef.current.rotation.x += delta * 0.8;
    meshRef.current.rotation.y += delta * 1.2;
    meshRef.current.position.y += Math.sin(elapsed * 2) * 0.002;
  });

  return (
    <mesh ref={meshRef}>
      <boxGeometry args={[0.5, 0.5, 0.5]} />
      <meshStandardMaterial
        color="#6366f1"
        emissive="#6366f1"
        emissiveIntensity={0.3}
        transparent
        opacity={1}
        wireframe
      />
    </mesh>
  );
}

interface Toast { id: number; message: string; }

export function NotificationToast3D() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const counter = useRef(0);

  useEffect(() => {
    const onTaskEvent = (data: any) => {
      const action = data.type || "task:updated";
      const label = action.replace("task:", "");
      const msg = `Task ${label}`;
      const id = ++counter.current;
      setToasts((prev) => [...prev.slice(-4), { id, message: msg }]);
      setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
    };

    const unsub1 = wsClient.on("task:created", onTaskEvent);
    const unsub2 = wsClient.on("task:updated", onTaskEvent);
    const unsub3 = wsClient.on("task:deleted", onTaskEvent);

    return () => { unsub1(); unsub2(); unsub3(); };
  }, []);

  return (
    <div className="fixed bottom-24 right-8 z-50 flex flex-col-reverse gap-2 pointer-events-none">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, x: 60, scale: 0.8 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 60, scale: 0.8 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="w-14 h-14"
          >
            <Canvas dpr={[0.5, 1]} camera={{ position: [0, 0, 2.5] }}>
              <ambientLight intensity={0.5} />
              <pointLight position={[2, 2, 2]} />
              <FloatingCube />
            </Canvas>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
