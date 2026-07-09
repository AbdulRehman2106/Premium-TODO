"use client";

import React, { Suspense, useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Float, MeshDistortMaterial, PerspectiveCamera, Text } from '@react-three/drei';
import { motion } from 'framer-motion-3d';
import { useAppStore, Task } from '@/lib/store';
import { useTheme } from 'next-themes';

function TaskCard3D({ task, index, viewMode }: { task: Task, index: number, viewMode: string }) {
  const { theme } = useTheme();
  const { selectedTask, setSelectedTask } = useAppStore();
  
  const isSelected = selectedTask?.id === task.id;

  const animState = useRef({ animating: false, progress: 0, visible: true }).current;

  useEffect(() => {
    if (task.status === 'completed') {
      animState.animating = true;
      animState.progress = 0;
    }
  }, [task.status]);

  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (animState.animating) {
      animState.progress += delta * 0.5;
      if (animState.progress >= 1) {
        animState.progress = 1;
        animState.animating = false;
        animState.visible = false;
      }
    }
    if (groupRef.current) {
      const p = animState.progress;
      groupRef.current.scale.setScalar(1 - p);
      groupRef.current.rotation.y = p * Math.PI * 2;
      groupRef.current.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mat = (child as THREE.Mesh).material as THREE.MeshStandardMaterial;
          if (mat && mat.opacity !== undefined) {
            mat.opacity = 0.9 * (1 - p);
          }
        }
      });
      if (!animState.visible && p >= 1) {
        groupRef.current.visible = false;
      }
    }
  });

  const cardColor = useMemo(() => {
    switch (theme) {
      case 'emerald': return '#00FF41';
      case 'frost': return '#00D2FF';
      case 'cyberpunk': return '#FCEE09';
      case 'midnight': return '#BB86FC';
      case 'neon': return '#00eeff';
      case 'glass': return '#ffffff';
      default: return '#FF0080';
    }
  }, [theme]);

  const position = useMemo(() => {
    if (isSelected) return [0, 0, 4] as [number, number, number];
    
    if (viewMode === 'grid') {
      const x = (index % 3 - 1) * 3.5;
      const y = (Math.floor(index / 3) - 0.5) * -4;
      return [x, y, 0] as [number, number, number];
    } else if (viewMode === 'orbit') {
      const angle = (index / 6) * Math.PI * 2; // Assuming 6 tasks for now
      return [Math.cos(angle) * 5, 0, Math.sin(angle) * 5] as [number, number, number];
    } else {
      const x = (Math.sin(index * 1.5) * 5);
      const y = (Math.cos(index * 2.1) * 4);
      const z = (Math.sin(index * 0.9) * 3);
      return [x, y, z] as [number, number, number];
    }
  }, [viewMode, index, isSelected]);

  const rotation = useMemo(() => {
    if (isSelected) return [0, 0, 0] as [number, number, number];
    if (viewMode === 'orbit') {
      return [0, -(index / 6) * Math.PI * 2 - Math.PI / 2, 0] as [number, number, number];
    }
    return [0, 0, 0] as [number, number, number];
  }, [viewMode, index, isSelected]);

  return (
    <motion.group
      animate={{ 
        x: position[0],
        y: position[1],
        z: position[2],
        rotateX: rotation[0],
        rotateY: rotation[1],
        rotateZ: rotation[2],
        scale: isSelected ? 1.2 : 1
      }}
      onClick={(e) => {
        e.stopPropagation();
        setSelectedTask(isSelected ? null : task);
      }}
      transition={{ type: 'spring', stiffness: 40, damping: 15 }}
    >
      <group ref={groupRef}>
        <Float speed={isSelected ? 0 : 2} rotationIntensity={0.3} floatIntensity={0.4}>
        <mesh>
          <boxGeometry args={[2.2, 3, 0.1]} />
          <MeshDistortMaterial 
            color={cardColor} 
            roughness={0.1} 
            metalness={0.8} 
            distort={isSelected ? 0 : 0.15} 
            transparent 
            opacity={0.9}
          />
        </mesh>
        
        <Text
          position={[0, 0.6, 0.06]}
          fontSize={0.22}
          color="white"
          anchorX="center"
          anchorY="middle"
          maxWidth={1.8}
          textAlign="center"
          font="/fonts/SpaceGrotesk-Bold.ttf"
        >
          {task.title}
        </Text>
        <Text
          position={[0, -0.3, 0.06]}
          fontSize={0.14}
          color={theme === 'emerald' ? '#00FF41' : theme === 'frost' ? '#00D2FF' : theme === 'cyberpunk' ? '#00FF9F' : theme === 'midnight' ? '#03DAC6' : '#FFD700'}
          anchorX="center"
          anchorY="middle"
        >
          {task.tags?.[0] || task.category || 'Uncategorized'}
        </Text>
      </Float>
      </group>
    </motion.group>
  );
}

export const TaskBoard3D: React.FC = () => {
  const { viewMode, tasks, setSelectedTask } = useAppStore();
  const { theme } = useTheme();

  const lightColor = useMemo(() => {
    switch (theme) {
      case 'emerald': return '#00FF41';
      case 'frost': return '#00D2FF';
      default: return '#FF0080';
    }
  }, [theme]);

  return (
    <div 
      className="w-full h-full bg-background transition-colors duration-1000"
      onClick={() => setSelectedTask(null)}
    >
      <Canvas shadows dpr={[1, 2]}>
        <PerspectiveCamera makeDefault position={[0, 0, 15]} fov={45} />
        <ambientLight intensity={0.4} />
        <pointLight position={[10, 10, 10]} intensity={1.5} color={lightColor} />
        <pointLight position={[-10, -10, -10]} intensity={0.8} color="#0070F3" />
        
        <Suspense fallback={null}>
          <group position={[0, 0, 0]}>
            {tasks.map((task, i) => (
              <TaskCard3D key={task.id} task={task} index={i} viewMode={viewMode} />
            ))}
          </group>
        </Suspense>

        <OrbitControls 
          enableZoom={true} 
          makeDefault 
          enablePan={false}
          maxDistance={25}
          minDistance={8}
        />
      </Canvas>
    </div>
  );
};
