'use client';

import { useRef, useMemo, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ScrollControls, useScroll, Float, MeshDistortMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { useThreeTheme } from '@/lib/threeTheme';

function MorphingGeometry({ scroll }: { scroll: ReturnType<typeof useScroll> }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const theme = useThreeTheme();

  const geometries = useMemo(
    () => [
      new THREE.IcosahedronGeometry(2, 1),
      new THREE.OctahedronGeometry(2, 0),
      new THREE.TorusKnotGeometry(1.5, 0.5, 64, 8),
      new THREE.DodecahedronGeometry(1.8, 1),
      new THREE.BoxGeometry(2.5, 2.5, 2.5),
    ],
    []
  );

  const color = useMemo(() => new THREE.Color(theme.accent), [theme.accent]);

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    const idx = Math.floor(scroll.offset * (geometries.length - 1) + 0.5);
    const t = (scroll.offset * (geometries.length - 1)) % 1;
    const current = geometries[Math.min(idx, geometries.length - 1)];
    const next = geometries[Math.min(idx + 1, geometries.length - 1)];

    const positions = current.attributes.position;
    const nextPositions = next.attributes.position;
    const geo = meshRef.current.geometry;
    const pos = geo.attributes.position;

    for (let i = 0; i < pos.count; i++) {
      const i3 = i * 3;
      pos.array[i3] = THREE.MathUtils.lerp(
        positions.array[i3] || 0,
        nextPositions.array[i3] || 0,
        t
      );
      pos.array[i3 + 1] = THREE.MathUtils.lerp(
        positions.array[i3 + 1] || 0,
        nextPositions.array[i3 + 1] || 0,
        t
      );
      pos.array[i3 + 2] = THREE.MathUtils.lerp(
        positions.array[i3 + 2] || 0,
        nextPositions.array[i3 + 2] || 0,
        t
      );
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();

    meshRef.current.rotation.x += delta * 0.2;
    meshRef.current.rotation.y += delta * 0.3;
  });

  return (
    <mesh ref={meshRef} scale={1.2}>
      <icosahedronGeometry args={[2, 1]} />
      <MeshDistortMaterial
        color={color}
        emissive={color}
        emissiveIntensity={theme.emissiveIntensity}
        metalness={0.6}
        roughness={0.2}
        wireframe={false}
        transparent
        opacity={0.85}
      />
    </mesh>
  );
}

function ParticleRing() {
  const count = 600;
  const theme = useThreeTheme();
  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const radius = 3.5 + Math.random() * 1.5;
      pos[i * 3] = Math.cos(angle) * radius;
      pos[i * 3 + 1] = Math.sin(angle) * radius * 0.3;
      pos[i * 3 + 2] = Math.sin(angle) * radius * 0.3;
    }
    return pos;
  }, [count]);
  const color = useMemo(() => new THREE.Color(theme.secondary), [theme.secondary]);

  useFrame((state, delta) => {
    // rotates via ref below
  });

  const pointsRef = useRef<THREE.Points>(null);
  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += 0.002;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.06}
        color={color}
        transparent
        opacity={0.6}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
}

function Scene() {
  const scroll = useScroll();
  const { pointer } = useThree();
  const groupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.position.x = pointer.x * 0.3;
      groupRef.current.position.y = pointer.y * 0.3;
    }
  });

  return (
    <group ref={groupRef}>
      <Float speed={1.2} rotationIntensity={0.4} floatIntensity={0.6}>
        <MorphingGeometry scroll={scroll} />
      </Float>
      <ParticleRing />
    </group>
  );
}

export default function Scroll3DTransitions() {
  return (
    <div className="fixed inset-0 pointer-events-none z-0">
      <Canvas camera={{ position: [0, 0, 8], fov: 50 }}>
        <Suspense fallback={null}>
          <ambientLight intensity={0.3} />
          <directionalLight position={[5, 5, 5]} intensity={0.8} />
          <pointLight position={[-5, -5, -5]} intensity={0.4} />
          <ScrollControls pages={5} damping={0.3}>
            <Scene />
          </ScrollControls>
        </Suspense>
      </Canvas>
    </div>
  );
}
