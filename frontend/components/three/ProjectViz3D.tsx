"use client";

import React, { Suspense, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Float, Text, Environment, MeshDistortMaterial } from '@react-three/drei';
import { useTheme } from 'next-themes';

export interface ProjectVizData {
  id: string;
  name: string;
  description?: string;
  status: string;
  color: string;
  taskCount: number;
  progress: number; // 0-100
}

interface IslandProps {
  project: ProjectVizData;
  index: number;
  total: number;
}

function ProjectIsland({ project, index, total }: IslandProps) {
  const { theme } = useTheme();
  const meshRef = useRef<THREE.Mesh>(null);

  // Theme-based island color
  const baseColor = useMemo(() => {
    switch (theme) {
      case 'emerald': return '#00FF41';
      case 'frost': return '#00D2FF';
      case 'cyberpunk': return '#FCEE09';
      case 'midnight': return '#BB86FC';
      case 'neon': return '#00eeff';
      case 'glass': return '#ffffff';
      default: return project.color || '#6366f1';
    }
  }, [theme, project.color]);

  // Arrange in orbit ring
  const angle = (index / total) * Math.PI * 2;
  const radius = 8;
  const position: [number, number, number] = [
    Math.cos(angle) * radius,
    // vertical stagger so not all at same height
    Math.sin(index * 1.7) * 1.5,
    Math.sin(angle) * radius,
  ];

  // Building height from task count, min 0.8, max 3.5
  const height = 0.8 + Math.min(project.taskCount, 20) * 0.14;

  // Progress -> emissive intensity
  const progressIntensity = project.progress / 100;

  return (
    <group position={position}>
      <Float speed={0.8 + (index % 3) * 0.3} rotationIntensity={0.2} floatIntensity={0.5}>
        {/* Island base — flattened sphere */}
        <mesh position={[0, -0.2, 0]} receiveShadow>
          <sphereGeometry args={[1.4, 32, 16]} />
          <MeshDistortMaterial
            color={baseColor}
            roughness={0.5}
            metalness={0.1}
            distort={0.2}
            transparent
            opacity={0.15}
          />
        </mesh>

        {/* Main building block — height reflects task count */}
        <mesh ref={meshRef} position={[0, height / 2, 0]} castShadow>
          <boxGeometry args={[0.9, height, 0.9]} />
          <meshStandardMaterial
            color={baseColor}
            roughness={0.3}
            metalness={0.6}
            emissive={new THREE.Color(baseColor)}
            emissiveIntensity={0.1 + progressIntensity * 0.5}
          />
        </mesh>

        {/* Top cap — progress color dot */}
        <mesh position={[0, height + 0.1, 0]}>
          <sphereGeometry args={[0.2 + progressIntensity * 0.15, 16, 16]} />
          <meshStandardMaterial
            color={progressIntensity > 0.5 ? '#00FF41' : progressIntensity > 0.2 ? '#FCEE09' : '#FF4D4D'}
            emissive={progressIntensity > 0.5 ? '#00FF41' : progressIntensity > 0.2 ? '#FCEE09' : '#FF4D4D'}
            emissiveIntensity={0.6}
          />
        </mesh>

        {/* Floating rim particles around base */}
        {Array.from({ length: 8 }).map((_, i) => {
          const a = (i / 8) * Math.PI * 2;
          return (
            <mesh
              key={i}
              position={[Math.cos(a) * 1.6, -0.1 + Math.sin(i * 2.3) * 0.15, Math.sin(a) * 1.6]}
            >
              <sphereGeometry args={[0.04, 8, 8]} />
              <meshStandardMaterial
                color={baseColor}
                emissive={baseColor}
                emissiveIntensity={0.3}
                transparent
                opacity={0.5}
              />
            </mesh>
          );
        })}
      </Float>

      {/* Label floating above */}
      <Text
        position={[0, 2.5 + height * 0.5, 0]}
        fontSize={0.25}
        color="white"
        anchorX="center"
        anchorY="middle"
        maxWidth={2}
        textAlign="center"
        font="/fonts/SpaceGrotesk-Bold.ttf"
      >
        {project.name}
      </Text>

      {/* Task count label */}
      <Text
        position={[0, 1.8 + height * 0.4, 0]}
        fontSize={0.12}
        color={baseColor}
        anchorX="center"
        anchorY="middle"
        font="/fonts/SpaceGrotesk-Bold.ttf"
      >
        {project.taskCount} tasks
      </Text>
    </group>
  );
}

interface ProjectViz3DProps {
  projects: ProjectVizData[];
}

export const ProjectViz3D: React.FC<ProjectViz3DProps> = ({ projects }) => {
  const { theme } = useTheme();

  const lightColor = useMemo(() => {
    switch (theme) {
      case 'emerald': return '#00FF41';
      case 'frost': return '#00D2FF';
      default: return '#FF0080';
    }
  }, [theme]);

  const bgColor = useMemo(() => {
    switch (theme) {
      case 'midnight': return '#0a0a1a';
      case 'glass': return '#1a1a2e';
      default: return '#000000';
    }
  }, [theme]);

  if (projects.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center text-muted-foreground/50 text-sm font-bold uppercase tracking-widest">
        No projects to visualize
      </div>
    );
  }

  return (
    <div className="w-full h-full">
      <Canvas shadows dpr={[1, 2]} gl={{ alpha: false }}>
        <color attach="background" args={[bgColor]} />
        <ambientLight intensity={0.3} />
        <pointLight position={[10, 15, 10]} intensity={1.5} color={lightColor} />
        <pointLight position={[-10, -5, -10]} intensity={0.6} color="#0070F3" />
        <directionalLight position={[0, 10, 5]} intensity={0.4} />

        <Suspense fallback={null}>
          <group position={[0, 0, 0]}>
            {projects.map((project, i) => (
              <ProjectIsland
                key={project.id}
                project={project}
                index={i}
                total={projects.length}
              />
            ))}
          </group>
          <Environment preset="night" />
        </Suspense>

        <OrbitControls
          enableZoom
          enablePan={false}
          maxDistance={25}
          minDistance={4}
          autoRotate
          autoRotateSpeed={0.6}
        />
      </Canvas>
    </div>
  );
};

export default ProjectViz3D;
