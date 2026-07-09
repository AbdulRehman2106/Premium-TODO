'use client';

import { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useThreeTheme } from '@/lib/threeTheme';

interface AITerminal3DProps {
  progress?: number;
  logs?: string[];
}

// ---------------------------------------------------------------------------
// Progress ring - uses setDrawRange on RingGeometry for arc fill
// ---------------------------------------------------------------------------
function ProgressRing({ progress, color }: { progress: number; color: THREE.Color }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  const SEGMENTS = 128;
  const INNER_RADIUS = 0.8;
  const OUTER_RADIUS = 1.0;

  // Full ring geometry (indices are sequential per phi-segment)
  const geometry = useMemo(
    () => new THREE.RingGeometry(INNER_RADIUS, OUTER_RADIUS, SEGMENTS, 1, 0, Math.PI * 2),
    []
  );

  useFrame(() => {
    // Slow constant rotation
    if (ringRef.current) ringRef.current.rotation.z += 0.003;
    if (meshRef.current) {
      meshRef.current.rotation.z += 0.003;
      const segCount = Math.floor((progress / 100) * SEGMENTS);
      meshRef.current.geometry.setDrawRange(0, Math.max(segCount * 6, 0));
    }
  });

  return (
    <>
      {/* Background full ring */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[INNER_RADIUS, OUTER_RADIUS, SEGMENTS]} />
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={0.07}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Progress arc ring */}
      <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]}>
        <primitive object={geometry} attach="geometry" />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.85}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Outer accent ring (thin) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.02, 1.08, SEGMENTS]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.15}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </>
  );
}

// ---------------------------------------------------------------------------
// Center sphere - grows and pulses with progress
// ---------------------------------------------------------------------------
function InnerSphere({ progress, color }: { progress: number; color: THREE.Color }) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.elapsedTime;
    const baseScale = 0.25 + (progress / 100) * 0.55;
    const pulse = 1 + Math.sin(t * 1.5) * 0.04;
    meshRef.current.scale.setScalar(baseScale * pulse);

    const mat = meshRef.current.material as THREE.MeshStandardMaterial;
    mat.emissiveIntensity = 0.15 + (progress / 100) * 0.85;
    mat.opacity = 0.3 + (progress / 100) * 0.6;
  });

  return (
    <mesh ref={meshRef} scale={0.25}>
      <sphereGeometry args={[0.5, 48, 48]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.15}
        metalness={0.2}
        roughness={0.3}
        transparent
        opacity={0.3}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  );
}

// ---------------------------------------------------------------------------
// Orbiting particles around the ring
// ---------------------------------------------------------------------------
function OrbitingParticles({ progress, color }: { progress: number; color: THREE.Color }) {
  const count = Math.floor((progress / 100) * 80) + 5;
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.1;
      const radius = 0.95 + Math.random() * 0.35;
      const yOff = (Math.random() - 0.5) * 0.12;
      arr[i * 3] = Math.cos(angle) * radius;
      arr[i * 3 + 1] = yOff;
      arr[i * 3 + 2] = Math.sin(angle) * radius;
    }
    return arr;
  }, [count]);

  const sizes = useMemo(() => {
    const arr = new Float32Array(count);
    for (let i = 0; i < count; i++) arr[i] = 0.03 + Math.random() * 0.06;
    return arr;
  }, [count]);

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = state.clock.elapsedTime * 0.25;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} count={count} />
      </bufferGeometry>
      <pointsMaterial
        size={0.05}
        color={color}
        transparent
        opacity={0.5}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

// ---------------------------------------------------------------------------
// Log particles - spawn rising particle bursts when new logs are added
// ---------------------------------------------------------------------------
interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  age: number;
  maxAge: number;
}

const MAX_PARTICLES = 3000;
const PARTICLES_PER_LOG = 20;

function LogParticles({ logs, color }: { logs: string[]; color: THREE.Color }) {
  const pointsRef = useRef<THREE.Points>(null);
  const particlesRef = useRef<Particle[]>([]);
  const prevLen = useRef(0);

  // Pre-allocated position buffer
  const posBuffer = useMemo(() => new Float32Array(MAX_PARTICLES * 3), []);

  // Detect new log entries and spawn particles
  useEffect(() => {
    if (logs.length > prevLen.current) {
      const newCount = logs.length - prevLen.current;
      for (let i = 0; i < newCount * PARTICLES_PER_LOG; i++) {
        const angle = Math.random() * Math.PI * 2;
        const radius = Math.random() * 0.8;
        particlesRef.current.push({
          x: Math.cos(angle) * radius,
          y: -1.8 - Math.random() * 0.4,
          z: Math.sin(angle) * radius,
          vx: (Math.random() - 0.5) * 0.4,
          vy: 0.4 + Math.random() * 0.7,
          vz: (Math.random() - 0.5) * 0.4,
          age: 0,
          maxAge: 3 + Math.random() * 3,
        });
      }
      // Keep within budget
      if (particlesRef.current.length > MAX_PARTICLES) {
        particlesRef.current = particlesRef.current.slice(-MAX_PARTICLES);
      }
    }
    prevLen.current = logs.length;
  }, [logs.length]);

  useFrame((_state, delta) => {
    const data = particlesRef.current;
    if (data.length === 0) return;

    // Update properties
    for (let i = data.length - 1; i >= 0; i--) {
      const p = data[i];
      p.age += delta;
      p.x += p.vx * delta;
      p.y += p.vy * delta;
      p.z += p.vz * delta;
      // Slight drift
      p.vx += (Math.random() - 0.5) * 0.2 * delta;
      p.vz += (Math.random() - 0.5) * 0.2 * delta;
    }

    // Compact removal of dead particles (in-place filter)
    let writeIdx = 0;
    for (let i = 0; i < data.length; i++) {
      if (data[i].age < data[i].maxAge) {
        if (writeIdx !== i) data[writeIdx] = data[i];
        writeIdx++;
      }
    }
    data.length = writeIdx;

    // Write positions
    for (let i = 0; i < data.length; i++) {
      posBuffer[i * 3] = data[i].x;
      posBuffer[i * 3 + 1] = data[i].y;
      posBuffer[i * 3 + 2] = data[i].z;
    }

    if (pointsRef.current) {
      const attr = pointsRef.current.geometry.attributes.position;
      const arr = attr.array as Float32Array;
      arr.set(posBuffer.subarray(0, data.length * 3));
      attr.needsUpdate = true;
      pointsRef.current.geometry.setDrawRange(0, data.length);
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[posBuffer, 3]} count={MAX_PARTICLES} />
      </bufferGeometry>
      <pointsMaterial
        size={0.05}
        color={color}
        transparent
        opacity={0.6}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

// ---------------------------------------------------------------------------
// Scene
// ---------------------------------------------------------------------------
function TerminalScene({ progress = 0, logs = [] }: AITerminal3DProps) {
  const theme = useThreeTheme();
  const accentColor = useMemo(() => new THREE.Color(theme.accent), [theme.accent]);
  const secondaryColor = useMemo(() => new THREE.Color(theme.secondary), [theme.secondary]);

  return (
    <>
      <ambientLight intensity={0.2} />
      <directionalLight position={[3, 5, 4]} intensity={0.5} />
      <pointLight position={[0, 1, 3]} intensity={0.6} color={accentColor} />

      {/* Slight fog for depth */}
      <fog attach="fog" args={['#000000', 6, 15]} />

      {/* Progress ring visualization */}
      <ProgressRing progress={progress} color={accentColor} />

      {/* Center sphere */}
      <InnerSphere progress={progress} color={accentColor} />

      {/* Orbiting dots */}
      <OrbitingParticles progress={progress} color={secondaryColor} />

      {/* Rising log particles */}
      <LogParticles logs={logs} color={accentColor} />
    </>
  );
}

// ---------------------------------------------------------------------------
// Public component
// ---------------------------------------------------------------------------
export default function AITerminal3D(props: AITerminal3DProps) {
  return (
    <Canvas
      camera={{ position: [0, 0.5, 4.5], fov: 50 }}
      dpr={[1, 1.5]}
      gl={{ alpha: true, antialias: true }}
      style={{ background: 'transparent' }}
    >
      <TerminalScene {...props} />
    </Canvas>
  );
}
