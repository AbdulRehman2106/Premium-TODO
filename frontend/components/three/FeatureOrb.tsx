"use client";

import React from 'react';
import { Float, RoundedBox, MeshTransmissionMaterial } from '@react-three/drei';

interface FeatureOrbProps {
  color?: string;
  index?: number;
  className?: string;
}

export const FeatureOrb: React.FC<FeatureOrbProps> = ({
  color = '#FF0080',
  index = 0,
  className,
}) => {
  const positions: [number, number, number][] = [
    [-2.5, 1.2, -0.5],
    [0, -1.5, 0.3],
    [2.5, 1.8, -0.2],
  ];

  const pos = positions[index % positions.length];

  return (
    <group>
      <Float speed={1.5 + index * 0.3} rotationIntensity={0.4} floatIntensity={0.6}>
        <RoundedBox args={[1.5, 1.5, 0.3]} radius={0.2} position={pos}>
          <MeshTransmissionMaterial
            transmission={0.9}
            thickness={0.5}
            roughness={0}
            metalness={0}
            ior={1.5}
            color={color}
          />
        </RoundedBox>
      </Float>
    </group>
  );
};

export default FeatureOrb;
