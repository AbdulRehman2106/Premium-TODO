"use client";

import React, { useRef, useMemo, useEffect, useCallback } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useThreeTheme } from '@/lib/threeTheme';

interface CelebrationEffectProps {
  trigger: number;
}

interface Particle {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  size: number;
}

const PARTICLE_COUNT = 80;

function BurstCore({ trigger }: { trigger: number }) {
  const theme = useThreeTheme();
  const particlesRef = useRef<THREE.Points>(null!);
  const burstRef = useRef<{
    active: boolean;
    particles: Particle[];
  }>({ active: false, particles: [] });

  const [positions, colors, sizes] = useMemo(() => [
    new Float32Array(PARTICLE_COUNT * 3),
    new Float32Array(PARTICLE_COUNT * 3),
    new Float32Array(PARTICLE_COUNT),
  ], []);

  const accentColor = useMemo(() => new THREE.Color(theme.accent), [theme.accent]);
  const secondaryColor = useMemo(() => new THREE.Color(theme.secondary), [theme.secondary]);
  const glowColor = useMemo(() => new THREE.Color(theme.glow), [theme.glow]);

  const triggerBurst = useCallback(() => {
    const burst = burstRef.current;
    burst.active = true;

    if (!burst.particles.length) {
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        burst.particles[i] = {
          pos: new THREE.Vector3(),
          vel: new THREE.Vector3(),
          life: 0,
          maxLife: 0,
          size: 0,
        };
      }
    }

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = 3 + Math.random() * 4;
      const p = burst.particles[i];
      p.pos.set(0, 0, 0);
      p.vel.set(
        Math.sin(phi) * Math.cos(theta) * speed,
        Math.sin(phi) * Math.sin(theta) * speed + 2,
        Math.cos(phi) * speed,
      );
      p.life = 0;
      p.maxLife = 1.2 + Math.random() * 0.8;
      p.size = 0.08 + Math.random() * 0.12;

      positions[i * 3] = 0;
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = 0;

      const cRand = Math.random();
      const c = cRand < 0.4 ? accentColor : cRand < 0.7 ? secondaryColor : glowColor;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;

      sizes[i] = p.size;
    }

    if (particlesRef.current) {
      const geom = particlesRef.current.geometry;
      geom.attributes.position.needsUpdate = true;
      geom.attributes.color.needsUpdate = true;
      if (geom.attributes.size) (geom.attributes.size as THREE.BufferAttribute).needsUpdate = true;
      (particlesRef.current.material as THREE.PointsMaterial).opacity = 1;
    }
  }, [accentColor, secondaryColor, glowColor, positions, colors, sizes]);

  useEffect(() => {
    triggerBurst();
  }, [trigger, triggerBurst]);

  useFrame((_, delta) => {
    const burst = burstRef.current;
    if (!burst.active || !particlesRef.current) return;

    const posAttr = particlesRef.current.geometry.attributes.position;
    const posArray = posAttr.array as Float32Array;
    const sizeAttr = particlesRef.current.geometry.attributes.size;
    let aliveCount = 0;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const p = burst.particles[i];
      if (!p) continue;

      p.life += delta;

      if (p.life < p.maxLife) {
        aliveCount++;
        p.vel.y -= delta * 4;
        p.vel.x *= 0.99;
        p.vel.z *= 0.99;
        p.pos.x += p.vel.x * delta;
        p.pos.y += p.vel.y * delta;
        p.pos.z += p.vel.z * delta;

        posArray[i * 3] = p.pos.x;
        posArray[i * 3 + 1] = p.pos.y;
        posArray[i * 3 + 2] = p.pos.z;

        // Shrink over life
        const progress = p.life / p.maxLife;
        if (sizeAttr) {
          (sizeAttr.array as Float32Array)[i] = p.size * (1 - progress * 0.7);
        }
      } else {
        posArray[i * 3 + 1] = -20;
      }
    }

    posAttr.needsUpdate = true;
    if (sizeAttr) sizeAttr.needsUpdate = true;

    const avgLife = burst.particles.reduce((s, p) => s + p.life, 0) / PARTICLE_COUNT;
    const avgMax = burst.particles.reduce((s, p) => s + p.maxLife, 0) / PARTICLE_COUNT;
    (particlesRef.current.material as THREE.PointsMaterial).opacity = Math.max(0, 1 - avgLife / avgMax);

    if (aliveCount === 0) {
      burst.active = false;
      (particlesRef.current.material as THREE.PointsMaterial).opacity = 0;
    }
  });

  useEffect(() => {
    return () => {
      // Dispose GPU resources on unmount
      if (particlesRef.current) {
        particlesRef.current.geometry.dispose();
        if (particlesRef.current.material) {
          (particlesRef.current.material as THREE.Material).dispose();
        }
      }
    };
  }, []);

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        <bufferAttribute attach="attributes-size" args={[sizes, 1]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.15}
        vertexColors
        transparent
        opacity={0}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

export const CelebrationEffect: React.FC<CelebrationEffectProps> = ({ trigger }) => {
  // Only render when trigger > 0
  if (trigger <= 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[100]">
      <Canvas dpr={[1, 2]} camera={{ position: [0, 0, 8], fov: 60 }}>
        <ambientLight intensity={0.5} />
        <BurstCore trigger={trigger} />
      </Canvas>
    </div>
  );
};
