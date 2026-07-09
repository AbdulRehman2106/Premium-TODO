"use client";

import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Suspense, lazy } from 'react';
import { useMouseParallax } from '@/lib/mouseParallax';

function ParallaxBridge() {
  useMouseParallax(0.02);
  return null;
}

const Hero3DContent = lazy(() => import('@/components/three/Hero3DContent').then(m => ({ default: m.Hero3DContent })));

export const DashboardBackground: React.FC = () => {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none opacity-40">
      <Canvas dpr={[0.5, 1]} frameloop="always">
        <ParallaxBridge />
        <Suspense fallback={null}>
          <Hero3DContent />
          <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.5} />
        </Suspense>
      </Canvas>
      <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/90 to-background pointer-events-none" />
    </div>
  );
};
