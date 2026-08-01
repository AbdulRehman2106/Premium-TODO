"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { MeshDistortMaterial } from "@react-three/drei";
import { useTheme } from "next-themes";
import * as THREE from "three";

function RotatingGeometry() {
  const meshRef = useRef<THREE.Mesh>(null!);
  const { theme } = useTheme();

  const accentColor = useMemo(() => {
    switch (theme) {
      case "sunset":      return "#FF0080";
      case "emerald":     return "#00FF41";
      case "frost":       return "#00D2FF";
      case "neon":        return "#00eeff";
      case "cyberpunk":   return "#FCEE09";
      case "midnight":    return "#BB86FC";
      case "multi-color": return "#FF007F";
      case "glass":       return "#6366f1";
      default:            return "#00eeff";
    }
  }, [theme]);

  useFrame((_s, delta) => {
    if (!meshRef.current) return;
    meshRef.current.rotation.x += delta * 0.3;
    meshRef.current.rotation.y += delta * 0.5;
  });

  return (
    <mesh ref={meshRef} scale={2.5}>
      <icosahedronGeometry args={[1, 1]} />
      <MeshDistortMaterial
        color={accentColor}
        speed={2}
        distort={0.3}
        radius={1}
        transparent
        opacity={0.7}
        wireframe
      />
    </mesh>
  );
}

function Particles({ color }: { color: string }) {
  const ref = useRef<THREE.Points>(null!);
  const COUNT = 80;
  const positions = useMemo(() => {
    // Deterministic pseudo-random spread — avoids impure render calls.
    const p = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) {
      const seed = Math.sin(i * 12.9898) * 43758.5453;
      const r = seed - Math.floor(seed);
      p[i * 3]     = (r - 0.5) * 8;
      p[i * 3 + 1] = (r * 1.7 - 0.5) * 8;
      p[i * 3 + 2] = (r * 2.3 - 0.5) * 8;
    }
    return p;
  }, []);

  useFrame((_s, delta) => {
    if (!ref.current) return;
    const pos = ref.current.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < COUNT; i++) {
      pos[i * 3]     += Math.sin(_s.clock.elapsedTime + i) * delta * 0.1;
      pos[i * 3 + 1] += Math.cos(_s.clock.elapsedTime + i) * delta * 0.1;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <Points ref={ref} positions={positions} stride={3} frustumCulled={false}>
      <pointsMaterial
        size={0.12}
        color={color}
        sizeAttenuation
        transparent
        opacity={0.8}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </Points>
  );
}

function Points(props: any) {
  return <points {...props} />;
}

function LoadingScene() {
  const { theme } = useTheme();

  const accentColor = useMemo(() => {
    switch (theme) {
      case "sunset":      return "#FF0080";
      case "emerald":     return "#00FF41";
      case "frost":       return "#00D2FF";
      case "neon":        return "#00eeff";
      case "cyberpunk":   return "#FCEE09";
      case "midnight":    return "#BB86FC";
      case "multi-color": return "#FF007F";
      case "glass":       return "#6366f1";
      default:            return "#00eeff";
    }
  }, [theme]);

  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[2, 2, 2]} intensity={1} />
      <RotatingGeometry />
      <Particles color={accentColor} />
    </>
  );
}

export default function DashboardLoading() {
  return (
    <div className="flex items-center justify-center min-h-screen relative">
      <div className="absolute inset-0">
        <Canvas dpr={[0.5, 1]} frameloop="always">
          <LoadingScene />
        </Canvas>
      </div>
      <div className="relative z-10 text-center">
        <div className="animate-pulse">
          <p className="text-lg font-black uppercase tracking-[0.3em] text-primary/70">
            Loading your neural workspace...
          </p>
          <div className="mt-6 flex justify-center gap-2">
            <span className="h-2 w-2 rounded-full bg-primary animate-bounce [animation-delay:0ms]" />
            <span className="h-2 w-2 rounded-full bg-primary animate-bounce [animation-delay:150ms]" />
            <span className="h-2 w-2 rounded-full bg-primary animate-bounce [animation-delay:300ms]" />
          </div>
        </div>
      </div>
    </div>
  );
}
