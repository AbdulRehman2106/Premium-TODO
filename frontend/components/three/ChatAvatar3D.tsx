"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { MeshDistortMaterial } from "@react-three/drei";
import { useThreeTheme } from "@/lib/threeTheme";
import * as THREE from "three";

interface ChatAvatar3DProps {
  isTyping?: boolean;
}

function AvatarGeometry({ isTyping = false }: { isTyping: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const theme = useThreeTheme();

  const accentColor = theme.accent;

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.elapsedTime;

    // Gentle float rotation
    meshRef.current.rotation.x += Math.sin(t * 0.5) * 0.002;
    meshRef.current.rotation.y += 0.008;

    // Pulse scale when typing
    const pulse = isTyping
      ? 1 + Math.sin(t * 4) * 0.08
      : 1 + Math.sin(t * 1.2) * 0.02;
    meshRef.current.scale.setScalar(pulse);

    // Pulse distort when typing
    const mat = meshRef.current.material as THREE.MeshPhysicalMaterial;
    if (isTyping) {
      mat.opacity = 0.6 + Math.sin(t * 3) * 0.3;
    } else {
      mat.opacity = 0.7;
    }
  });

  return (
    <mesh ref={meshRef} scale={4}>
      <icosahedronGeometry args={[0.5, 0]} />
      <MeshDistortMaterial
        color={accentColor}
        speed={isTyping ? 4 : 1.5}
        distort={isTyping ? 0.6 : 0.2}
        radius={1}
        transparent
        opacity={0.7}
      />
    </mesh>
  );
}

function AvatarScene({ isTyping }: { isTyping: boolean }) {
  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[2, 3, 4]} intensity={0.8} />
      <pointLight position={[-2, 1, 2]} intensity={0.4} />
      <AvatarGeometry isTyping={isTyping} />
    </>
  );
}

export default function ChatAvatar3D({ isTyping = false }: ChatAvatar3DProps) {
  return (
    <Canvas
      camera={{ position: [0, 0, 3], fov: 40 }}
      dpr={[1, 1.5]}
      gl={{ alpha: true, antialias: true }}
      style={{ width: 40, height: 40 }}
    >
      <AvatarScene isTyping={isTyping} />
    </Canvas>
  );
}
