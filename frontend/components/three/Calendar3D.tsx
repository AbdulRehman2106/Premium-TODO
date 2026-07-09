'use client';

import React, { useRef, useMemo, useState, useCallback } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import * as THREE from 'three';
import { useThreeTheme } from '@/lib/threeTheme';

interface DayData {
  date: string;
  count: number;
}

interface Calendar3DProps {
  taskData: DayData[];
  onDaySelect?: (date: string) => void;
}

function interpolateColor(min: number, max: number, value: number): THREE.Color {
  const t = max === min ? 0 : (value - min) / (max - min);
  const green = new THREE.Color('#00FF41');
  const yellow = new THREE.Color('#FFD700');
  const red = new THREE.Color('#FF3333');

  if (t < 0.5) {
    return green.clone().lerp(yellow, t * 2);
  }
  return yellow.clone().lerp(red, (t - 0.5) * 2);
}

function DayCube({
  data,
  index,
  total,
  maxCount,
  onSelect,
}: {
  data: DayData;
  index: number;
  total: number;
  maxCount: number;
  onSelect?: (date: string) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  // Orbital position around Y axis
  const angle = (index / total) * Math.PI * 2;
  const orbitRadius = 4.5;
  const baseHeight = Math.max(data.count, 0.05);
  const heightScale = 2.5 / Math.max(maxCount, 1);
  const cubeHeight = Math.max(baseHeight * heightScale, 0.1);

  const x = Math.sin(angle) * orbitRadius;
  const z = Math.cos(angle) * orbitRadius;

  const color = useMemo(() => interpolateColor(0, maxCount, data.count), [data.count, maxCount]);

  const dayOfMonth = useMemo(() => {
    const d = new Date(data.date);
    return d.getDate().toString();
  }, [data.date]);

  useFrame((state) => {
    if (groupRef.current) {
      // Slow orbit rotation
      groupRef.current.position.x = Math.sin(angle + state.clock.elapsedTime * 0.08) * orbitRadius;
      groupRef.current.position.z = Math.cos(angle + state.clock.elapsedTime * 0.08) * orbitRadius;
      // Gentle floating
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.2 + index) * 0.25;
      // Always face camera
      groupRef.current.lookAt(state.camera.position);
    }
    if (meshRef.current) {
      meshRef.current.scale.y = THREE.MathUtils.lerp(
        meshRef.current.scale.y,
        hovered ? 1.12 : 1,
        0.08
      );
    }
  });

  const handleClick = useCallback(() => {
    onSelect?.(data.date);
  }, [data.date, onSelect]);

  return (
    <group ref={groupRef} position={[x, 0, z]}>
        <mesh
          ref={meshRef}
          onPointerEnter={() => setHovered(true)}
          onPointerLeave={() => setHovered(false)}
          onClick={handleClick}
        >
          <boxGeometry args={[0.6, cubeHeight, 0.6]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={hovered ? 0.5 : 0.15}
            metalness={0.25}
            roughness={0.35}
          />
        </mesh>
        {/* Day label */}
        <Text
          position={[0, -cubeHeight / 2 - 0.35, 0]}
          fontSize={0.2}
          color="#b0b0b0"
          anchorX="center"
          anchorY="middle"
        >
          {dayOfMonth}
        </Text>
    </group>
  );
}

function Scene({ taskData, onDaySelect }: Calendar3DProps) {
  const theme = useThreeTheme();
  const accentColor = useMemo(() => new THREE.Color(theme.accent), [theme.accent]);

  const maxCount = useMemo(
    () => Math.max(...taskData.map((d) => d.count), 1),
    [taskData]
  );

  const total = taskData.length;

  return (
    <>
      <ambientLight intensity={0.25} />
      <directionalLight position={[5, 10, 5]} intensity={0.7} />
      <directionalLight position={[-5, -5, -5]} intensity={0.3} color="#8888ff" />
      <pointLight position={[0, 6, 0]} intensity={0.6} color={accentColor} />

      {/* Center platform ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]}>
        <ringGeometry args={[2.8, 3.2, 48]} />
        <meshStandardMaterial
          color={accentColor}
          transparent
          opacity={0.15}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Center label */}
      <Text
        position={[0, 0.6, 0]}
        fontSize={0.35}
        color="#808080"
        anchorX="center"
        anchorY="middle"
      >
        This Week
      </Text>

      {taskData.map((d, i) => (
        <DayCube
          key={d.date}
          data={d}
          index={i}
          total={total}
          maxCount={maxCount}
          onSelect={onDaySelect}
        />
      ))}

      <OrbitControls
        autoRotate
        autoRotateSpeed={0.8}
        enableDamping={true}
        dampingFactor={0.05}
        enablePan={false}
        minPolarAngle={Math.PI / 5}
        maxPolarAngle={Math.PI / 2.2}
        target={[0, 0.5, 0]}
      />
    </>
  );
}

export default function Calendar3D({ taskData, onDaySelect }: Calendar3DProps) {
  if (!taskData || taskData.length === 0) {
    return (
      <div className="w-full h-full min-h-[400px] flex items-center justify-center text-muted-foreground">
        No task data available
      </div>
    );
  }

  return (
    <div className="w-full h-full min-h-[400px]">
      <Canvas camera={{ position: [0, 4, 8], fov: 50 }}>
        <React.Suspense fallback={null}>
          <Scene taskData={taskData} onDaySelect={onDaySelect} />
        </React.Suspense>
      </Canvas>
    </div>
  );
}
