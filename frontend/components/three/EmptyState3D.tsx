"use client";

import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Text } from '@react-three/drei';
import * as THREE from 'three';
import { useTheme } from 'next-themes';

function EmptyScene() {
  const { theme } = useTheme();
  const ringRef = useRef<THREE.Mesh>(null!);
  const particlesRef = useRef<THREE.Points>(null!);
  const groupRef = useRef<THREE.Group>(null!);

  const accentColor = useMemo(() => {
    switch (theme) {
      case 'sunset': return '#FF0080';
      case 'emerald': return '#00FF41';
      case 'frost': return '#00D2FF';
      case 'neon': return '#00eeff';
      case 'cyberpunk': return '#FCEE09';
      case 'midnight': return '#BB86FC';
      default: return '#6366f1';
    }
  }, [theme]);

  // 200 particles arranged in a torus ring shape
  const particlePositions = useMemo(() => {
    const count = 200;
    const pos = new Float32Array(count * 3);
    const majorRadius = 2.2;
    const minorRadius = 0.3;
    for (let i = 0; i < count; i++) {
      const u = (i / count) * Math.PI * 2;
      const v = Math.random() * Math.PI * 2;
      const r = minorRadius * (0.5 + Math.random() * 0.5);
      pos[i * 3] = (majorRadius + r * Math.cos(v)) * Math.cos(u);
      pos[i * 3 + 1] = r * Math.sin(v);
      pos[i * 3 + 2] = (majorRadius + r * Math.cos(v)) * Math.sin(u);
    }
    return pos;
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);

    if (ringRef.current) {
      ringRef.current.rotation.x += dt * 0.3;
      ringRef.current.rotation.y += dt * 0.5;
    }

    if (particlesRef.current) {
      particlesRef.current.rotation.y += dt * 0.15;
    }

    if (groupRef.current) {
      groupRef.current.rotation.x += (state.pointer.y * 0.2 - groupRef.current.rotation.x) * 0.02;
      groupRef.current.rotation.y += (state.pointer.x * 0.2 - groupRef.current.rotation.y) * 0.02;
    }
  });

  return (
    <group ref={groupRef}>
      <ambientLight intensity={0.3} />
      <pointLight position={[5, 5, 5]} intensity={1} color={accentColor} />

      {/* Glowing ring */}
      <mesh ref={ringRef}>
        <torusGeometry args={[2, 0.08, 16, 64]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={0.6}
          roughness={0.2}
          metalness={0.3}
        />
      </mesh>

      {/* Faint particle ring */}
      <points ref={particlesRef} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[particlePositions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.04}
          color={accentColor}
          transparent
          opacity={0.4}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      {/* Floating text */}
      <Float speed={2} rotationIntensity={0.15} floatIntensity={0.4}>
        <Text
          fontSize={0.35}
          position={[0, -2.8, 0]}
          color={accentColor}
          anchorX="center"
          anchorY="middle"
          fillOpacity={0.7}
        >
          Awaiting your first task
        </Text>
      </Float>
    </group>
  );
}

export const EmptyState3D: React.FC = () => {
  return (
    <div className="w-full h-full min-h-[300px]">
      <Canvas dpr={[0.5, 1]} camera={{ position: [0, 0, 6], fov: 50 }}>
        <EmptyScene />
      </Canvas>
    </div>
  );
};

export default EmptyState3D;
