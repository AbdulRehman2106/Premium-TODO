"use client";

import React, { useCallback, useRef, useMemo, useEffect, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { motion } from 'framer-motion-3d';
import { Float, Text } from '@react-three/drei';
import * as THREE from 'three';
import { useThreeTheme } from '@/lib/threeTheme';

interface Notification3DProps {
  show: boolean;
  message: string;
  onComplete?: () => void;
}

const AUTO_HIDE_DELAY = 4000;

function HolographicCard({ message, visible, onFadeOut }: { message: string; visible: boolean; onFadeOut: () => void }) {
  const theme = useThemeRef();
  const meshRef = useRef<THREE.Mesh>(null!);
  const glowRef = useRef<THREE.Mesh>(null!);
  const [showContent, setShowContent] = useState(false);

  const holographicMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: theme.accent,
    metalness: 0.9,
    roughness: 0.1,
    transparent: true,
    opacity: 0,
    emissive: theme.glow,
    emissiveIntensity: 0.4,
    side: THREE.DoubleSide,
  }), [theme]);

  const glowMaterial = useMemo(() => new THREE.MeshBasicMaterial({
    color: theme.glow,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  }), [theme]);

  const edgeMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: theme.accent,
    metalness: 0.6,
    roughness: 0.2,
    transparent: true,
    opacity: 0,
    emissive: theme.secondary,
    emissiveIntensity: 0.6,
    side: THREE.DoubleSide,
  }), [theme]);

  const animRef = useRef({ phase: 'idle', time: 0 });

  useFrame((_, delta) => {
    const anim = animRef.current;

    if (anim.phase === 'fade-in') {
      anim.time += delta * 1.5;
      const t = Math.min(anim.time, 1);
      const ease = 1 - Math.pow(1 - t, 3);

      holographicMaterial.opacity = ease * 0.92;
      glowMaterial.opacity = ease * 0.35;
      edgeMaterial.opacity = ease * 0.8;

      if (meshRef.current) {
        meshRef.current.scale.setScalar(0.8 + ease * 0.2);
      }
      if (glowRef.current) {
        glowRef.current.scale.setScalar(1 + (1 - ease) * 0.3);
      }

      if (t >= 1) {
        anim.phase = 'hold';
        anim.time = 0;
        setShowContent(true);
      }
    }

    if (anim.phase === 'hold') {
      anim.time += delta;
      // Pulse glow gently
      glowMaterial.opacity = 0.35 + Math.sin(anim.time * 3) * 0.1;
      holographicMaterial.emissiveIntensity = 0.4 + Math.sin(anim.time * 2) * 0.15;

      if (anim.time > 2.5) {
        anim.phase = 'fade-out';
        anim.time = 0;
        setShowContent(false);
      }
    }

    if (anim.phase === 'fade-out') {
      anim.time += delta * 1.2;
      const t = Math.min(anim.time, 1);
      holographicMaterial.opacity = 0.92 * (1 - t);
      glowMaterial.opacity = 0.35 * (1 - t);
      edgeMaterial.opacity = 0.8 * (1 - t);

      if (t >= 1) {
        anim.phase = 'done';
        onFadeOut();
      }
    }
  });

  useEffect(() => {
    if (visible) {
      animRef.current.phase = 'fade-in';
      animRef.current.time = 0;
      setShowContent(false);
    }
  }, [visible]);

  return (
    <motion.group
      initial={{ rotateY: -Math.PI }}
      animate={{ rotateY: visible ? 0 : -Math.PI }}
      transition={{ duration: 0.8, ease: [0.34, 1.56, 0.64, 1] }}
    >
      {/* Glow halo behind card */}
      <mesh ref={glowRef} position={[0, 0, -0.05]}>
        <planeGeometry args={[3.2, 2.2]} />
        <primitive object={glowMaterial} />
      </mesh>

      {/* Main holographic card face */}
      <mesh ref={meshRef} position={[0, 0, 0]}>
        <planeGeometry args={[2.8, 1.8]} />
        <primitive object={holographicMaterial} />
      </mesh>

      {/* Edge border */}
      <mesh position={[0, 0, 0.01]}>
        <planeGeometry args={[2.6, 1.6]} />
        <primitive object={edgeMaterial} />
      </mesh>

      {/* Message text */}
      {showContent && (
        <Float speed={1} floatIntensity={0.15} rotationIntensity={0.05}>
          <Text
            position={[0, 0, 0.05]}
            fontSize={0.13}
            maxWidth={2.4}
            textAlign="center"
            color="white"
            anchorX="center"
            anchorY="middle"
            font="/fonts/Inter-Bold.ttf"
          >
            {message}
          </Text>
        </Float>
      )}
    </motion.group>
  );
}

function useThemeRef() {
  const theme = useThreeTheme();
  const stableRef = useRef(theme);
  // Shallow-compare to prevent stale object identity from triggering material remount
  if (theme.accent !== stableRef.current.accent || theme.secondary !== stableRef.current.secondary || theme.glow !== stableRef.current.glow) {
    stableRef.current = theme;
  }
  return useMemo(() => ({
    accent: new THREE.Color(stableRef.current.accent),
    secondary: new THREE.Color(stableRef.current.secondary),
    glow: new THREE.Color(stableRef.current.glow),
  }), [stableRef.current.accent, stableRef.current.secondary, stableRef.current.glow]);
}

export const Notification3D: React.FC<Notification3DProps> = ({ show, message, onComplete }) => {
  const [visible, setVisible] = useState(false);
  const messageRef = useRef(message);

  useEffect(() => {
    if (show) {
      messageRef.current = message;
      setVisible(true);
    }
  }, [show, message]);

  const handleFadeOut = useCallback(() => {
    setVisible(false);
    onComplete?.();
  }, [onComplete]);

  if (!visible) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[90] flex items-center justify-center">
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0, 4.5], fov: 45 }}
        className="w-full h-full"
      >
        <React.Suspense fallback={null}>
          <ambientLight intensity={0.5} />
          <directionalLight position={[2, 3, 4]} intensity={0.8} />
          <pointLight position={[-2, 1, 3]} intensity={0.4} color="#8888ff" />
          <HolographicCard
            key={messageRef.current}
            message={messageRef.current}
            visible={visible}
            onFadeOut={handleFadeOut}
          />
        </React.Suspense>
      </Canvas>
    </div>
  );
};

export default Notification3D;
