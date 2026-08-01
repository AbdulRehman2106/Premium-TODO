"use client";
import { useRef, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

const COLUMN_POSITIONS: Record<string, [number, number, number]> = {
  todo: [-4.5, 0, 0],
  pending: [-1.5, 0, 0],
  done: [1.5, 0, 0],
  expired: [4.5, 0, 0],
};

function CameraPivot({ activeCol }: { activeCol: string | null }) {
  const groupRef = useRef<THREE.Group>(null!);
  const targetPos = useRef(new THREE.Vector3(0, 0, 6));

  useEffect(() => {
    if (activeCol && COLUMN_POSITIONS[activeCol]) {
      const [x] = COLUMN_POSITIONS[activeCol];
      targetPos.current.set(x * -0.15, 0, 6);
    } else {
      targetPos.current.set(0, 0, 6);
    }
  }, [activeCol]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    groupRef.current.position.lerp(targetPos.current, delta * 3);
  });

  return (
    <group ref={groupRef}>
      <ambientLight intensity={0.3} />
      <pointLight position={[0, 3, 3]} intensity={0.5} />
      {/* Decorative floating columns */}
      {Object.entries(COLUMN_POSITIONS).map(([key, pos]) => (
        <mesh key={key} position={pos}>
          <boxGeometry args={[0.02, 2, 0.02]} />
          <meshBasicMaterial
            color={key === activeCol ? "#6366f1" : "#ffffff"}
            transparent
            opacity={key === activeCol ? 0.6 : 0.15}
          />
        </mesh>
      ))}
    </group>
  );
}

export function Kanban3DOverlay({ activeCol }: { activeCol: string | null }) {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 opacity-20">
      <Canvas dpr={[0.5, 1]} camera={{ position: [0, 0, 6], fov: 30 }}>
        <CameraPivot activeCol={activeCol} />
      </Canvas>
    </div>
  );
}
