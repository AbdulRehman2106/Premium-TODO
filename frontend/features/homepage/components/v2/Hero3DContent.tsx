"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { 
  Float, 
  TorusKnot, 
  Environment, 
  ContactShadows, 
  OrbitControls,
  MeshDistortMaterial,
  MeshWobbleMaterial
} from "@react-three/drei";
import * as THREE from "three";

function Scene() {
  return (
    <>
      <ambientLight intensity={0.5} />
      <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={2} color="white" />
      <pointLight position={[-10, -10, -10]} intensity={1} color="hsl(var(--primary))" />
      
      <Float speed={2} rotationIntensity={1} floatIntensity={2}>
        <TorusKnot args={[1, 0.3, 128, 16]} position={[0, 0, 0]} scale={0.8}>
          <MeshDistortMaterial 
            color="white" 
            speed={3} 
            distort={0.4} 
            roughness={0.1}
            metalness={1}
            emissive="hsl(var(--primary))"
            emissiveIntensity={0.2}
          />
        </TorusKnot>
      </Float>

      <Float speed={3} rotationIntensity={2} floatIntensity={1} position={[2, 1, -1]}>
        <mesh scale={0.5}>
          <icosahedronGeometry args={[1, 15]} />
          <MeshWobbleMaterial color="hsl(var(--accent))" speed={2} factor={0.6} />
        </mesh>
      </Float>

      <ContactShadows 
        position={[0, -2.5, 0]} 
        opacity={0.4} 
        scale={20} 
        blur={2} 
        far={4.5} 
      />
      <Environment preset="city" />
    </>
  );
}

export function Hero3D() {
  return (
    <div className="absolute inset-0 z-0 h-full w-full pointer-events-none md:pointer-events-auto">
      <Canvas camera={{ position: [0, 0, 5], fov: 45 }}>
        <Scene />
        <OrbitControls enableZoom={false} enablePan={false} />
      </Canvas>
    </div>
  );
}
