"use client";

import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, Icosahedron, MeshDistortMaterial, Points, PointMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { useTheme } from 'next-themes';
import { useMouseParallax } from '@/lib/mouseParallax';

function AuthScene() {
  const { theme } = useTheme();
  const meshRef = useRef<THREE.Mesh>(null!);
  const pointsRef = useRef<THREE.Points>(null!);
  const parallaxRef = useMouseParallax(0.02);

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

  useFrame((state) => {
    const px = parallaxRef.current.x;
    const py = parallaxRef.current.y;
    if (meshRef.current) {
      meshRef.current.rotation.x += (py * 0.3 - meshRef.current.rotation.x) * 0.02;
      meshRef.current.rotation.y += (px * 0.3 - meshRef.current.rotation.y) * 0.02;
    }
    if (pointsRef.current) {
      pointsRef.current.rotation.y += 0.0005;
      pointsRef.current.rotation.x += py * 0.005;
      pointsRef.current.rotation.z += px * 0.005;
    }
  });

  return (
    <>
      <ambientLight intensity={0.4} />
      <pointLight position={[5, 5, 5]} intensity={0.8} color={accentColor} />
      <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.5}>
        <Icosahedron ref={meshRef} args={[1, 1]} visible>
          <MeshDistortMaterial
            color={accentColor}
            roughness={0.2}
            metalness={0.8}
            distort={0.3}
            speed={2}
            transparent
            opacity={0.85}
          />
        </Icosahedron>
      </Float>
    </>
  );
}

function AuthParticles({ color }: { color: string }) {
  const ref = useRef<THREE.Points>(null!);
  const positions = useMemo(() => {
    const p = new Float32Array(500 * 3);
    for (let i = 0; i < 500 * 3; i++) p[i] = (Math.random() - 0.5) * 20;
    return p;
  }, []);

  useFrame((_state, delta) => {
    if (ref.current) {
      ref.current.rotation.y += Math.min(delta, 0.05) * 0.02;
    }
  });

  return (
    <Points ref={ref} positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial
        size={0.03}
        color={color}
        transparent
        opacity={0.3}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </Points>
  );
}

export const AuthBackground: React.FC = () => {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none">
      <Canvas dpr={[0.5, 1]} camera={{ position: [0, 0, 5], fov: 60 }}>
        <React.Suspense fallback={null}>
          <AuthScene />
        </React.Suspense>
      </Canvas>
    </div>
  );
};

export default AuthBackground;
