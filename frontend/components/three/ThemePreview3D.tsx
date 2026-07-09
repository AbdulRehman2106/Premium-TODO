"use client";

import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { MeshDistortMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { useTheme } from 'next-themes';
import { useThreeTheme } from '@/lib/threeTheme';

/**
 * Maps every theme from themes.ts to a fallback accent hex.
 * Used when themeName is explicitly provided (bypasses useThreeTheme
 * which only covers the common subset).
 */
const THEME_ACCENT_MAP: Record<string, string> = {
  sunset:      '#FF0080',
  emerald:     '#00FF41',
  frost:       '#00D2FF',
  neon:        '#00eeff',
  cyberpunk:   '#FCEE09',
  midnight:    '#BB86FC',
  'multi-color': '#FF007F',
  glass:       '#6366f1',
  light:       '#3b82f6',
  dark:        '#a78bfa',
  black:       '#ffffff',
  minimal:     '#111111',
  blue:        '#3b82f6',
  green:       '#22c55e',
  purple:      '#a855f7',
  red:         '#ef4444',
  orange:      '#f97316',
  yellow:      '#eab308',
  pink:        '#ec4899',
  cyan:        '#06b6d4',
  teal:        '#14b8a6',
  lime:        '#84cc16',
  indigo:      '#6366f1',
  gray:        '#6b7280',
  violet:      '#8b5cf6',
};

function TorusKnotPreview({ accent }: { accent: string }) {
  const meshRef = useRef<THREE.Mesh>(null!);
  const color = useMemo(() => new THREE.Color(accent), [accent]);

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.x += delta * 0.4;
      meshRef.current.rotation.y += delta * 0.6;
    }
  });

  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[5, 5, 5]} intensity={1.2} color={accent} />
      <pointLight position={[-3, -2, 4]} intensity={0.4} color="#ffffff" />
      <mesh ref={meshRef}>
        <torusKnotGeometry args={[1, 0.35, 128, 16]} />
        <MeshDistortMaterial
          color={color}
          roughness={0.15}
          metalness={0.85}
          distort={0.25}
          speed={2}
          transparent
          opacity={0.92}
          emissive={color}
          emissiveIntensity={0.15}
        />
      </mesh>
    </>
  );
}

interface ThemePreview3DProps {
  /** Optional explicit theme name — overrides the one from next-themes. */
  themeName?: string;
  /** Optional className for the outer container. */
  className?: string;
}

export function ThemePreview3D({ themeName, className = '' }: ThemePreview3DProps) {
  const { theme } = useTheme();
  const threeTheme = useThreeTheme();

  const accent = useMemo(() => {
    if (themeName) {
      return THEME_ACCENT_MAP[themeName] || '#6366f1';
    }
    return threeTheme.accent;
  }, [themeName, threeTheme]);

  return (
    <div
      className={`w-full h-full min-h-[160px] rounded-2xl overflow-hidden bg-gradient-to-br from-black/50 via-black/30 to-black/40 ${className}`}
    >
      <Canvas camera={{ position: [0, 0, 3.4], fov: 42 }} dpr={[1, 1.5]} gl={{ antialias: true }}>
        <React.Suspense fallback={null}>
          <TorusKnotPreview accent={accent} />
        </React.Suspense>
      </Canvas>
    </div>
  );
}

export default ThemePreview3D;
