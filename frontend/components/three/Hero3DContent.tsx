"use client";

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Points, PointMaterial, PerspectiveCamera, ScrollControls, useScroll } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import { useTheme } from 'next-themes';
import { useMouseParallax } from '@/lib/mouseParallax';

// 1. Reduced Neural Network Nodes
const NeuralNetwork: React.FC<{ color: string }> = ({ color }) => {
  const ref = useRef<THREE.Points>(null!);
  const points = useMemo(() => {
    const p = new Float32Array(200 * 3);
    for (let i = 0; i < 200 * 3; i++) p[i] = (Math.random() - 0.5) * 20;
    return p;
  }, []);
  const parallaxRef = useMouseParallax(0.03);

  useFrame(() => {
    if (ref.current) {
      ref.current.rotation.x += (parallaxRef.current.y * 0.1 - ref.current.rotation.x) * 0.02;
      ref.current.rotation.y += (parallaxRef.current.x * 0.1 - ref.current.rotation.y) * 0.02;
    }
  });

  return (
    <Points ref={ref} positions={points} stride={3}>
      <PointMaterial size={0.08} color={color} sizeAttenuation depthWrite={false} />
    </Points>
  );
};

// 2. Reduced Cinematic Particle Flow
const ParticleFlow: React.FC<{ color: string }> = ({ color }) => {
  const ref = useRef<THREE.Points>(null!);
  const scroll = useScroll();
  const parallaxRef = useMouseParallax(0.015);

  useFrame((state, delta) => {
    const px = parallaxRef.current.x;
    const py = parallaxRef.current.y;
    ref.current.rotation.z += Math.min(delta, 0.05) * 0.15;
    ref.current.rotation.x += (py * 0.08 + (scroll ? scroll.offset * Math.PI * 0.3 : 0) - ref.current.rotation.x) * 0.02;
    ref.current.rotation.y += (px * 0.08 - ref.current.rotation.y) * 0.02;
  });

  const particles = useMemo(() => {
    const p = new Float32Array(2000 * 3);
    for (let i = 0; i < 2000 * 3; i++) p[i] = (Math.random() - 0.5) * 40;
    return p;
  }, []);

  return (
    <Points ref={ref} positions={particles} stride={3}>
      <PointMaterial size={0.035} color={color} transparent opacity={0.4} blending={THREE.AdditiveBlending} />
    </Points>
  );
};

export const Hero3DContent: React.FC = () => {
  const { theme } = useTheme();

  const accentColor = useMemo(() => {
    switch (theme) {
      case 'emerald': return '#00FF41';
      case 'frost': return '#00D2FF';
      case 'cyberpunk': return '#FCEE09';
      case 'midnight': return '#BB86FC';
      default: return '#FF0080';
    }
  }, [theme]);

  return (
    <ScrollControls pages={1} damping={0.1}>
      <EffectComposer>
        <Bloom
          luminanceThreshold={0.2}
          luminanceSmoothing={0.9}
          intensity={1.5}
          mipmapBlur
        />
      </EffectComposer>

      <PerspectiveCamera makeDefault position={[0, 0, 10]} fov={50} />
      <ambientLight intensity={0.3} />
      <pointLight position={[5, 5, 5]} intensity={1.2} color={accentColor} />

      <NeuralNetwork color={accentColor} />
      <ParticleFlow color={accentColor} />
    </ScrollControls>
  );
};
