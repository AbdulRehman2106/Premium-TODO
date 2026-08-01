"use client";
import { useRef, useMemo, useEffect, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useGamificationStore } from "@/stores/gamificationStore";

function Ring({ streak }: { streak: number }) {
  const ref = useRef<THREE.Mesh>(null!);
  const glowRef = useRef<THREE.Mesh>(null!);
  const scale = Math.min(1 + streak * 0.08, 3);
  const hue = useMemo(() => Math.min(streak * 12, 360), [streak]);

  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.x += delta * 0.2;
      ref.current.rotation.z += delta * 0.1;
    }
    if (glowRef.current) {
      glowRef.current.rotation.x -= delta * 0.15;
      glowRef.current.rotation.y += delta * 0.2;
    }
  });

  const color = `hsl(${hue}, 100%, 60%)`;

  return (
    <group scale={scale}>
      <mesh ref={ref}>
        <torusGeometry args={[1.2, 0.03, 16, 64]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} transparent opacity={0.8} />
      </mesh>
      <mesh ref={glowRef}>
        <torusGeometry args={[1.4, 0.01, 8, 48]} />
        <meshBasicMaterial color={color} transparent opacity={0.3} />
      </mesh>
    </group>
  );
}

export function StreakRing3D() {
  const [mounted, setMounted] = useState(false);
  const streak = useGamificationStore((s) => s.streak);
  useEffect(() => setMounted(true), []);

  if (!mounted) return null;

  return (
    <div className="fixed bottom-6 right-6 w-20 h-20 z-50 pointer-events-none">
      <Canvas dpr={[0.5, 1]} camera={{ position: [0, 0, 4] }}>
        <ambientLight intensity={0.5} />
        <pointLight position={[2, 2, 2]} />
        <Ring streak={streak} />
      </Canvas>
    </div>
  );
}
