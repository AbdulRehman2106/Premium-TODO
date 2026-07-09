"use client";

import React, { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Points, PointMaterial, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import { useTheme } from 'next-themes';

// ── Parameterized dot layer ─────────────────────────────────────────────────
interface DotLayerProps {
  count: number;
  size: number;
  opacity: number;
  velocity: number;
  color: string;
}

const DotLayer: React.FC<DotLayerProps> = ({ count, size, opacity, velocity, color }) => {
  const ref = useRef<THREE.Points>(null!);
  const visibleRef = useRef(true);
  useEffect(() => {
    const handler = () => { visibleRef.current = document.visibilityState === 'visible'; };
    document.addEventListener('visibilitychange', handler);
    return () => document.removeEventListener('visibilitychange', handler);
  }, []);

  const { positions, velocities } = useMemo(() => {
    const pos  = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * 140;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 140;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 20;

      vel[i * 3]     = (Math.random() - 0.5) * velocity;
      vel[i * 3 + 1] = (Math.random() - 0.5) * velocity;
      vel[i * 3 + 2] = 0;
    }
    return { positions: pos, velocities: vel };
  }, [count, velocity]);

  useFrame((_s, delta) => {
    if (!ref.current || !visibleRef.current) return;
    const pos = ref.current.geometry.attributes.position.array as Float32Array;
    const dt = Math.min(delta * 60, 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3]     += velocities[i * 3]     * dt;
      pos[i * 3 + 1] += velocities[i * 3 + 1] * dt;
      if (pos[i * 3]     >  70) pos[i * 3]     = -70;
      if (pos[i * 3]     < -70) pos[i * 3]     =  70;
      if (pos[i * 3 + 1] >  70) pos[i * 3 + 1] = -70;
      if (pos[i * 3 + 1] < -70) pos[i * 3 + 1] =  70;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <Points ref={ref} positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial
        size={size}
        color={color}
        sizeAttenuation
        transparent
        opacity={opacity}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </Points>
  );
};

// ── Scene ─────────────────────────────────────────────────────────────────────
const Scene: React.FC = () => {
  const { theme } = useTheme();

  const accentColor = useMemo(() => {
    switch (theme) {
      case 'sunset':      return '#FF0080';  // hot pink
      case 'emerald':     return '#00FF41';  // matrix green
      case 'frost':       return '#00D2FF';  // ice blue
      case 'neon':        return '#00eeff';  // cyan
      case 'cyberpunk':   return '#FCEE09';  // yellow
      case 'midnight':    return '#BB86FC';  // purple
      case 'multi-color': return '#FF007F';  // pink-red
      case 'glass':       return '#6366f1';  // indigo
      default:            return '#00eeff';  // cyan (root theme)
    }
  }, [theme]);

  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0, 50]} fov={75} />
      <DotLayer count={150}  size={0.55} opacity={1.0}  velocity={0.01}  color={accentColor} />
      <DotLayer count={250}  size={0.22} opacity={0.85} velocity={0.008} color={accentColor} />
      <DotLayer count={1000} size={0.07} opacity={0.5}  velocity={0.005} color={accentColor} />
    </>
  );
};

// ── Full-page background ──────────────────────────────────────────────────────
export const GlobalBackground: React.FC = () => {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none bg-black">
      <Canvas dpr={[0.5, 1]} frameloop="always">
        <Scene />
      </Canvas>
    </div>
  );
};
