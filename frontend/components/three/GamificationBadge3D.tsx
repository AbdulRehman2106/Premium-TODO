"use client";

import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Torus, Cone, Sphere } from '@react-three/drei';
import * as THREE from 'three';
import { useThreeTheme } from '@/lib/threeTheme';

interface GamificationBadge3DProps {
  level: number;
  points: number;
}

interface BurstParticle {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
}

export const GamificationBadge3D: React.FC<GamificationBadge3DProps> = ({ level, points }) => {
  const theme = useThreeTheme();
  const groupRef = useRef<THREE.Group>(null!);
  const particlesRef = useRef<THREE.Points>(null!);
  const prevLevelRef = useRef(level);

  const burstRef = useRef<{
    active: boolean;
    time: number;
    particles: BurstParticle[];
  }>({ active: false, time: 0, particles: [] });

  const accentColor = useMemo(() => new THREE.Color(theme.accent), [theme.accent]);
  const secondaryColor = useMemo(() => new THREE.Color(theme.secondary), [theme.secondary]);
  const glowColor = useMemo(() => new THREE.Color(theme.glow), [theme.glow]);

  const PARTICLE_COUNT = 60;

  const [positions, colors] = useMemo(() => {
    return [
      new Float32Array(PARTICLE_COUNT * 3),
      new Float32Array(PARTICLE_COUNT * 3),
    ];
  }, []);

  // Detect level up to trigger particle burst
  useEffect(() => {
    if (level <= prevLevelRef.current) {
      prevLevelRef.current = level;
      return;
    }

    const burst = burstRef.current;
    burst.active = true;
    burst.time = 0;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = 2 + Math.random() * 3;

      if (!burst.particles[i]) {
        burst.particles[i] = {
          pos: new THREE.Vector3(),
          vel: new THREE.Vector3(),
          life: 0,
          maxLife: 1.5 + Math.random() * 0.5,
        };
      }

      burst.particles[i].pos.set(0, 0, 0);
      burst.particles[i].vel.set(
        Math.sin(phi) * Math.cos(theta) * speed,
        Math.sin(phi) * Math.sin(theta) * speed + 1.5,
        Math.cos(phi) * speed,
      );
      burst.particles[i].life = 0;
      burst.particles[i].maxLife = 1.5 + Math.random() * 0.5;

      positions[i * 3] = 0;
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = 0;

      const c = Math.random() > 0.5 ? accentColor : secondaryColor;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    if (particlesRef.current) {
      const geom = particlesRef.current.geometry;
      geom.attributes.position.needsUpdate = true;
      geom.attributes.color.needsUpdate = true;
      (particlesRef.current.material as THREE.PointsMaterial).opacity = 1;
    }

    prevLevelRef.current = level;
  }, [level, accentColor, secondaryColor, positions, colors]);

  useFrame((_, delta) => {
    // Slow continuous rotation of the entire group
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.5;
    }

    const burst = burstRef.current;
    if (!burst.active || !particlesRef.current) return;

    burst.time += delta;

    const posAttr = particlesRef.current.geometry.attributes.position;
    const posArray = posAttr.array as Float32Array;
    let aliveCount = 0;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const p = burst.particles[i];
      if (!p) continue;

      p.life += delta;

      if (p.life < p.maxLife) {
        aliveCount++;
        p.vel.y -= delta * 3; // gravity
        p.pos.x += p.vel.x * delta;
        p.pos.y += p.vel.y * delta;
        p.pos.z += p.vel.z * delta;

        posArray[i * 3] = p.pos.x;
        posArray[i * 3 + 1] = p.pos.y;
        posArray[i * 3 + 2] = p.pos.z;
      } else {
        // Hide dead particles
        posArray[i * 3 + 1] = -20;
      }
    }

    posAttr.needsUpdate = true;

    // Fade opacity based on average life progress
    const avgLife = burst.particles.reduce((s, p) => s + p.life, 0) / PARTICLE_COUNT;
    const avgMax = burst.particles.reduce((s, p) => s + p.maxLife, 0) / PARTICLE_COUNT;
    (particlesRef.current.material as THREE.PointsMaterial).opacity = Math.max(0, 1 - avgLife / avgMax);

    if (aliveCount === 0) {
      burst.active = false;
      (particlesRef.current.material as THREE.PointsMaterial).opacity = 0;
    }
  });

  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 5, 5]} intensity={0.8} />
      <directionalLight position={[-4, -3, -4]} intensity={0.4} color="#8888ff" />

      <group ref={groupRef}>
        <Float speed={1.5} floatIntensity={0.4} rotationIntensity={0.3}>
          {/* Main medal ring (torus) */}
          <Torus args={[0.8, 0.2, 16, 32]}>
            <meshStandardMaterial
              color={accentColor}
              metalness={0.7}
              roughness={0.2}
              emissive={glowColor}
              emissiveIntensity={theme.emissiveIntensity * 0.3}
            />
          </Torus>

          {/* Crown spikes around top edge */}
          {Array.from({ length: 10 }).map((_, i) => {
            const angle = (i / 10) * Math.PI * 2;
            const radius = 0.78;
            return (
              <Cone
                key={i}
                args={[0.1, 0.3, 6]}
                position={[Math.sin(angle) * radius, 0.3, Math.cos(angle) * radius]}
              >
                <meshStandardMaterial
                  color={secondaryColor}
                  metalness={0.5}
                  roughness={0.3}
                  emissive={secondaryColor}
                  emissiveIntensity={theme.emissiveIntensity * 0.2}
                />
              </Cone>
            );
          })}

          {/* Inner accent ring */}
          <Torus args={[0.55, 0.06, 12, 24]}>
            <meshStandardMaterial
              color={secondaryColor}
              metalness={0.4}
              roughness={0.4}
            />
          </Torus>

          {/* Center gem sphere */}
          <Sphere args={[0.18, 20, 20]}>
            <meshStandardMaterial
              color={accentColor}
              emissive={glowColor}
              emissiveIntensity={theme.emissiveIntensity}
              metalness={0.9}
              roughness={0.1}
            />
          </Sphere>

          {/* Decorative gem dots around center */}
          {Array.from({ length: 8 }).map((_, i) => {
            const angle = (i / 8) * Math.PI * 2;
            return (
              <Sphere
                key={`dot-${i}`}
                args={[0.025, 8, 8]}
                position={[Math.sin(angle) * 0.35, 0, Math.cos(angle) * 0.35]}
              >
                <meshStandardMaterial
                  color={accentColor}
                  emissive={glowColor}
                  emissiveIntensity={0.3}
                />
              </Sphere>
            );
          })}
        </Float>

        {/* Particle burst system (outside Float so particles don't bob) */}
        <points ref={particlesRef}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[positions, 3]}
            />
            <bufferAttribute
              attach="attributes-color"
              args={[colors, 3]}
            />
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
      </group>
    </>
  );
};
