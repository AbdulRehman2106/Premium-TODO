"use client";

import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Canvas, useFrame } from '@react-three/fiber';
import { TorusKnot, Environment, ContactShadows } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';

const ShowcaseModel = () => {
  const meshRef = useRef<THREE.Mesh>(null!);
  useFrame((state, delta) => {
    meshRef.current.rotation.y += delta * 0.2;
    meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime) * 0.2;
  });

  return (
    <>
      <TorusKnot ref={meshRef} args={[1, 0.3, 128, 32]}>
        <meshStandardMaterial
          color="#ffffff"
          metalness={0.9}
          roughness={0.1}
          envMapIntensity={2}
        />
      </TorusKnot>
      <ContactShadows position={[0, -2, 0]} opacity={0.4} scale={5} blur={2} />
    </>
  );
};

export const ShowcaseSection: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null!);
  const { scrollYProgress } = useScroll({ target: containerRef });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '20%']);

  return (
    <section ref={containerRef} className="h-screen py-24 relative flex items-center overflow-hidden bg-transparent">
      <div className="max-w-7xl mx-auto px-8 grid grid-cols-1 md:grid-cols-2 gap-12 items-center z-10">
        <motion.div style={{ y }} className="space-y-6">
          <span className="text-primary font-bold tracking-[0.2em] uppercase text-xs">Visual Architecture</span>
          <h2 className="text-5xl md:text-7xl font-bold font-display uppercase italic">
            <span className="text-chrome">Immersive</span><br />
            <span className="text-multi-tone text-glow">Workspace</span>
          </h2>
          <p className="text-gray-400 text-lg leading-relaxed">
            Experience your tasks as physical entities in a zero-gravity environment.
            Drag, drop, and reorganize your priorities in real-time 3D space.
          </p>
        </motion.div>

        <div className="h-[500px] w-full">
          <Canvas camera={{ position: [0, 0, 5] }}>
            <React.Suspense fallback={null}>
              <ambientLight intensity={0.5} />
              <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} />
              <Environment preset="city" />
              <EffectComposer>
                <Bloom luminanceThreshold={0.1} luminanceSmoothing={0.9} intensity={1.2} mipmapBlur />
              </EffectComposer>
              <ShowcaseModel />
            </React.Suspense>
          </Canvas>
        </div>
      </div>
    </section>
  );
};
