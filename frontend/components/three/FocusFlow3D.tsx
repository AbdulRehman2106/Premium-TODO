'use client';

import { useRef, useMemo, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import { useThreeTheme } from '@/lib/threeTheme';

interface FocusFlow3DProps {
  isActive: boolean;
  isComplete: boolean;
  secondsLeft: number;
  accentColor?: string;
}

function ParticleTunnel({ isActive, isComplete, secondsLeft, accentColor }: FocusFlow3DProps) {
  const count = 2000;
  const theme = useThreeTheme();
  const meshRef = useRef<THREE.Points>(null);

  const { positions, velocities } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const radius = 0.5 + Math.random() * 4;
      const angle = Math.random() * Math.PI * 2;
      const z = (Math.random() - 0.5) * 30;
      pos[i * 3] = Math.cos(angle) * radius;
      pos[i * 3 + 1] = Math.sin(angle) * radius;
      pos[i * 3 + 2] = z;
      vel[i * 3] = 0;
      vel[i * 3 + 1] = 0;
      vel[i * 3 + 2] = -(0.02 + Math.random() * 0.04);
    }
    return { positions: pos, velocities: vel };
  }, [count]);

  const color = useMemo(
    () => new THREE.Color(accentColor || theme.accent),
    [accentColor, theme.accent]
  );

  useFrame(() => {
    if (!meshRef.current) return;
    const pos = meshRef.current.geometry.attributes.position.array as Float32Array;
    const speed = isActive ? 1 : isComplete ? 0.1 : 0.01;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      pos[i3 + 2] += velocities[i3 + 2] * speed;
      if (pos[i3 + 2] < -15) {
        pos[i3 + 2] = 15;
        const radius = 0.5 + Math.random() * 4;
        const angle = Math.random() * Math.PI * 2;
        pos[i3] = Math.cos(angle) * radius;
        pos[i3 + 1] = Math.sin(angle) * radius;
      }
    }
    meshRef.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.08}
        color={color}
        transparent
        opacity={isComplete ? 0.3 : 0.7}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

function GlowSphere({ isActive, isComplete }: { isActive: boolean; isComplete: boolean }) {
  const theme = useThreeTheme();
  const meshRef = useRef<THREE.Mesh>(null);
  const color = useMemo(() => new THREE.Color(theme.accent), [theme.accent]);

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    const pulse = isActive
      ? 1 + Math.sin(state.clock.elapsedTime * 2) * 0.05
      : isComplete
      ? 1 + Math.sin(state.clock.elapsedTime * 0.5) * 0.1
      : 1;
    meshRef.current.scale.setScalar(pulse);
  });

  return (
    <mesh ref={meshRef} position={[0, 0, -5]}>
      <sphereGeometry args={[0.6, 32, 32]} />
      <meshBasicMaterial
        color={color}
        transparent
        opacity={isComplete ? 0.4 : 0.8}
      />
    </mesh>
  );
}

function TunnelScene(props: FocusFlow3DProps) {
  const { pointer } = useThree();
  const groupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (groupRef.current && props.isActive) {
      groupRef.current.rotation.x = pointer.y * 0.1;
      groupRef.current.rotation.y = pointer.x * 0.1;
    }
  });

  return (
    <group ref={groupRef}>
      <ParticleTunnel {...props} />
      <GlowSphere isActive={props.isActive} isComplete={props.isComplete} />
    </group>
  );
}

export default function FocusFlow3D(props: FocusFlow3DProps) {
  return (
    <div className="fixed inset-0 z-50 pointer-events-none">
      <Canvas camera={{ position: [0, 0, 5], fov: 60 }}>
        <Suspense fallback={null}>
          <TunnelScene {...props} />
          <EffectComposer>
            <Bloom
              luminanceThreshold={0.2}
              luminanceSmoothing={0.9}
              intensity={0.8}
            />
          </EffectComposer>
        </Suspense>
      </Canvas>
    </div>
  );
}
