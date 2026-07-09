"use client";

import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { useThreeTheme } from '@/lib/threeTheme';

function PhoneModel({ accent }: { accent: string }) {
  const ringRef = useRef<THREE.Mesh>(null!);
  const color = useMemo(() => new THREE.Color(accent), [accent]);

  useFrame((_, delta) => {
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.5;
    }
  });

  return (
    <>
      <ambientLight intensity={0.6} />
      <pointLight position={[3, 3, 3]} intensity={0.8} color={accent} />
      <pointLight position={[-2, -1, 2]} intensity={0.3} color="#ffffff" />

      {/* Glowing install ring */}
      <mesh ref={ringRef}>
        <torusGeometry args={[1.2, 0.04, 16, 32]} />
        <meshBasicMaterial color={color} transparent opacity={0.5} />
      </mesh>

      {/* Floating phone */}
      <Float speed={2} rotationIntensity={0.15} floatIntensity={0.3}>
        <group>
          {/* Phone body */}
          <RoundedBox args={[0.9, 1.5, 0.1]} radius={0.12} smoothness={4}>
            <meshPhysicalMaterial
              color={color}
              roughness={0.2}
              metalness={0.8}
              transparent
              opacity={0.85}
              emissive={color}
              emissiveIntensity={0.08}
            />
          </RoundedBox>
          {/* Screen */}
          <RoundedBox
            args={[0.7, 1.1, 0.12]}
            position={[0, 0.1, 0.08]}
            radius={0.05}
            smoothness={4}
          >
            <meshBasicMaterial color="#000000" transparent opacity={0.7} />
          </RoundedBox>
        </group>
      </Float>
    </>
  );
}

interface PWABanner3DProps {
  className?: string;
}

export function PWABanner3D({ className = '' }: PWABanner3DProps) {
  const threeTheme = useThreeTheme();

  return (
    <div className={`h-12 w-12 shrink-0 ${className}`}>
      <Canvas
        camera={{ position: [0, 0, 3.5], fov: 40 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true }}
      >
        <React.Suspense fallback={null}>
          <PhoneModel accent={threeTheme.accent} />
        </React.Suspense>
      </Canvas>
    </div>
  );
}

export default PWABanner3D;
