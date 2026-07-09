'use client';

import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Float, Text } from '@react-three/drei';
import * as THREE from 'three';
import { useThreeTheme } from '@/lib/threeTheme';

interface TeamMember {
  id: string;
  user_email?: string;
  user_name?: string;
  role: string;
}

interface TeamVisualization3DProps {
  members: TeamMember[];
  onSelectMember?: (m: TeamMember) => void;
}

function Avatar({
  member,
  index,
  total,
  onSelect,
}: {
  member: TeamMember;
  index: number;
  total: number;
  onSelect?: (m: TeamMember) => void;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const theme = useThreeTheme();

  const angle = (index / total) * Math.PI * 2;
  const radius = 5;
  const x = Math.cos(angle) * radius;
  const z = Math.sin(angle) * radius;

  const isOwner = member.role === 'owner';
  const color = useMemo(
    () => new THREE.Color(isOwner ? theme.accent : theme.secondary),
    [isOwner, theme.accent, theme.secondary]
  );

  const displayName = member.user_name || member.user_email?.split('@')[0] || `User ${index + 1}`;

  useFrame((state) => {
    if (meshRef.current) {
      const hoverOffset = Math.sin(state.clock.elapsedTime * 0.8 + index) * 0.15;
      meshRef.current.position.y = hoverOffset;
    }
  });

  return (
    <group position={[0, 0, 0]}>
      <Float speed={1.2 + index * 0.1} rotationIntensity={0.3} floatIntensity={0.5}>
        <mesh
          ref={meshRef}
          position={[x, 0.3, z]}
          onClick={() => onSelect?.(member)}
          onPointerEnter={(e) => {
            const mesh = e.object as THREE.Mesh;
            if (mesh.material) {
              const mat = mesh.material as THREE.MeshStandardMaterial;
              mat.emissiveIntensity = 0.6;
            }
          }}
          onPointerLeave={(e) => {
            const mesh = e.object as THREE.Mesh;
            if (mesh.material) {
              const mat = mesh.material as THREE.MeshStandardMaterial;
              mat.emissiveIntensity = 0;
            }
          }}
        >
          {isOwner ? <dodecahedronGeometry args={[0.7, 0]} /> : <icosahedronGeometry args={[0.6, 0]} />}
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.2}
            metalness={0.3}
            roughness={0.4}
          />
        </mesh>
      </Float>
      <Text
        position={[x, -0.5, z]}
        fontSize={0.2}
        color="#ffffff"
        anchorX="center"
        anchorY="top"
        maxWidth={2}
        outlineWidth={0.02}
        outlineColor="#000000"
      >
        {displayName}
      </Text>
    </group>
  );
}

function CentralHub() {
  const theme = useThreeTheme();
  const color = useMemo(() => new THREE.Color(theme.glow), [theme.glow]);
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.x += delta * 0.5;
      meshRef.current.rotation.y += delta * 0.8;
    }
  });

  return (
    <Float speed={1} floatIntensity={0.3}>
      <mesh ref={meshRef}>
        <torusGeometry args={[1.2, 0.08, 16, 48]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.6}
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>
    </Float>
  );
}

function Scene({ members, onSelectMember }: TeamVisualization3DProps) {
  return (
    <>
      <ambientLight intensity={0.3} />
      <directionalLight position={[5, 10, 5]} intensity={0.8} />
      <pointLight position={[0, 3, 0]} intensity={0.6} />

      <CentralHub />

      {members.map((member, i) => (
        <Avatar
          key={member.id}
          member={member}
          index={i}
          total={members.length}
          onSelect={onSelectMember}
        />
      ))}

      <OrbitControls
        autoRotate
        autoRotateSpeed={1.0}
        enableDamping={true}
        dampingFactor={0.05}
        enablePan={false}
        minDistance={4}
        maxDistance={15}
        target={[0, 0, 0]}
      />
    </>
  );
}

export default function TeamVisualization3D({ members, onSelectMember }: TeamVisualization3DProps) {
  return (
    <div className="w-full h-full min-h-[400px]">
      <Canvas camera={{ position: [0, 3, 10], fov: 50 }}>
        <Scene members={members} onSelectMember={onSelectMember} />
      </Canvas>
    </div>
  );
}
