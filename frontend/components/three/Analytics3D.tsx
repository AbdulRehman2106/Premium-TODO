'use client';

import { useRef, useMemo, useState, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Float } from '@react-three/drei';
import * as THREE from 'three';
import { useThreeTheme } from '@/lib/threeTheme';

interface BarData {
  label: string;
  completed: number;
  pending: number;
  expired: number;
}

interface Analytics3DProps {
  data: BarData[];
}

function Bar({
  position,
  height,
  color,
  label,
}: {
  position: [number, number, number];
  height: number;
  color: string;
  label: string;
}) {
  const [hovered, setHovered] = useState(false);
  const meshRef = useRef<THREE.Mesh>(null);
  const colorObj = useMemo(() => new THREE.Color(color), [color]);

  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.scale.y = THREE.MathUtils.lerp(meshRef.current.scale.y, hovered ? 1.08 : 1, 0.1);
    }
  });

  return (
    <mesh
      ref={meshRef}
      position={position}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <boxGeometry args={[0.4, height, 0.4]} />
      <meshStandardMaterial
        color={colorObj}
        emissive={colorObj}
        emissiveIntensity={hovered ? 0.5 : 0.15}
        metalness={0.3}
        roughness={0.4}
      />
    </mesh>
  );
}

function BarGroup({
  data,
  index,
}: {
  data: BarData;
  index: number;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const xPos = (index - 1.5) * 3;

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        0,
        0.05
      );
    }
  });

  const maxVal = Math.max(data.completed, data.pending, data.expired, 1);
  const scale = 4 / maxVal;

  const bars = useMemo(
    () => [
      { key: 'completed', height: data.completed * scale, color: '#00FF41', label: 'Completed' },
      { key: 'pending', height: data.pending * scale, color: '#00D2FF', label: 'Pending' },
      { key: 'expired', height: data.expired * scale, color: '#FF3333', label: 'Expired' },
    ],
    [data, scale]
  );

  return (
    <group ref={groupRef} position={[xPos, 0, 0]}>
      {bars.map((bar, i) => (
        <Bar
          key={bar.key}
          position={[i - 0.6, bar.height / 2, 0]}
          height={Math.max(bar.height, 0.05)}
          color={bar.color}
          label={bar.label}
        />
      ))}
      <Float speed={1.5} floatIntensity={0.3}>
        <mesh position={[0, -0.3, 0]}>
          <planeGeometry args={[2.5, 0.02]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.2} />
        </mesh>
      </Float>
    </group>
  );
}

function Scene({ data }: Analytics3DProps) {
  const theme = useThreeTheme();
  const accentColor = useMemo(() => new THREE.Color(theme.accent), [theme.accent]);

  return (
    <>
      <ambientLight intensity={0.3} />
      <directionalLight position={[5, 10, 5]} intensity={0.8} />
      <pointLight position={[-3, 5, -3]} intensity={0.5} color={accentColor} />
      <pointLight position={[3, 5, 3]} intensity={0.5} color={accentColor} />

      {data.map((d, i) => (
        <BarGroup key={d.label} data={d} index={i} />
      ))}

      <OrbitControls
        autoRotate
        autoRotateSpeed={1.5}
        enableDamping={true}
        dampingFactor={0.05}
        enablePan={false}
        minPolarAngle={Math.PI / 4}
        maxPolarAngle={Math.PI / 2.5}
        target={[0, 1.5, 0]}
      />
    </>
  );
}

export default function Analytics3D({ data }: Analytics3DProps) {
  return (
    <div className="w-full h-full min-h-[400px]">
      <Canvas camera={{ position: [6, 4, 8], fov: 45 }}>
        <Suspense fallback={null}>
          <Scene data={data} />
        </Suspense>
      </Canvas>
    </div>
  );
}
