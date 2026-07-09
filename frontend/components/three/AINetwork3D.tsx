'use client';

import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useThreeTheme } from '@/lib/threeTheme';

interface AINetwork3DProps {
  isProcessing?: boolean;
  insightCount?: number;
}

// ---------------------------------------------------------------------------
// Particle background
// ---------------------------------------------------------------------------
function Particles({ count = 150 }: { count?: number }) {
  const meshRef = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i++) arr[i] = (Math.random() - 0.5) * 40;
    return arr;
  }, [count]);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.015;
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.01) * 0.05;
    }
  });

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} count={count} />
      </bufferGeometry>
      <pointsMaterial size={0.08} color="#ffffff" transparent opacity={0.4} sizeAttenuation />
    </points>
  );
}

// ---------------------------------------------------------------------------
// Node with pulse ring
// ---------------------------------------------------------------------------
interface NodeData {
  pos: THREE.Vector3;
  connections: number[]; // indices of other nodes
}

function NetworkNode({
  node,
  color,
  isProcessing,
}: {
  node: NodeData;
  color: THREE.Color;
  isProcessing: boolean;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const phase = useMemo(() => Math.random() * Math.PI * 2, []);
  const ringRotation = useMemo(() => new THREE.Euler(Math.random() * Math.PI, Math.random() * Math.PI, 0), []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const pulse = isProcessing
      ? 0.6 + Math.sin(t * 3 + phase) * 0.4
      : 0.3 + Math.sin(t * 0.8 + phase) * 0.15;

    if (meshRef.current) {
      meshRef.current.scale.setScalar(0.8 + pulse * 0.4);
      const mat = meshRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 0.2 + pulse * 0.6;
    }

    // Expanding ring
    if (ringRef.current) {
      const ringScale = isProcessing
        ? 1 + (Math.sin(t * 2 + phase) * 0.5 + 0.5) * 0.8
        : 1 + (Math.sin(t * 0.5 + phase) * 0.5 + 0.5) * 0.3;
      ringRef.current.scale.setScalar(ringScale);
      const ringMat = ringRef.current.material as THREE.MeshBasicMaterial;
      ringMat.opacity = isProcessing
        ? Math.max(0, 1 - (ringScale - 1) / 1.2) * 0.5
        : Math.max(0, 1 - (ringScale - 1) / 1.2) * 0.2;
    }
  });

  return (
    <group position={node.pos}>
      <mesh ref={meshRef}>
        <sphereGeometry args={[0.2, 16, 16]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.3} metalness={0.3} roughness={0.5} />
      </mesh>
      <mesh ref={ringRef} rotation={ringRotation}>
        <ringGeometry args={[0.35, 0.45, 32]} />
        <meshBasicMaterial color={'#ffffff'} transparent opacity={0.2} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  );
}

// ---------------------------------------------------------------------------
// Edges with data-flow pulse
// ---------------------------------------------------------------------------
function Edges({
  nodes,
  color,
  isProcessing,
}: {
  nodes: NodeData[];
  color: THREE.Color;
  isProcessing: boolean;
}) {
  // Build geometry for all edges
  const positions = useMemo(() => {
    const pairs: THREE.Vector3[] = [];
    nodes.forEach((n, i) => {
      n.connections.forEach((j) => {
        if (j > i) {
          pairs.push(n.pos, nodes[j].pos);
        }
      });
    });
    const arr = new Float32Array(pairs.length * 3);
    pairs.forEach((v, idx) => {
      arr[idx * 3] = v.x;
      arr[idx * 3 + 1] = v.y;
      arr[idx * 3 + 2] = v.z;
    });
    return arr;
  }, [nodes]);

  const lineRef = useRef<THREE.LineSegments>(null);

  useFrame((state) => {
    if (!lineRef.current) return;
    const mat = lineRef.current.material as THREE.LineBasicMaterial;
    if (isProcessing) {
      mat.opacity = 0.3 + (Math.sin(state.clock.elapsedTime * 2) * 0.5 + 0.5) * 0.5;
    } else {
      mat.opacity = 0.1 + (Math.sin(state.clock.elapsedTime * 0.5) * 0.5 + 0.5) * 0.15;
    }
  });

  return (
    <lineSegments ref={lineRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
          count={positions.length / 3}
        />
      </bufferGeometry>
      <lineBasicMaterial color={color} transparent opacity={0.2} />
    </lineSegments>
  );
}

// ---------------------------------------------------------------------------
// Dataflow particles traveling along edges
// ---------------------------------------------------------------------------
function DataFlowParticles({
  nodes,
  color,
  isProcessing,
}: {
  nodes: NodeData[];
  color: THREE.Color;
  isProcessing: boolean;
}) {
  const pointRef = useRef<THREE.Points>(null);

  // Gather edge midpoints (for flow particle positions)
  const midpoints = useMemo(() => {
    const pts: number[] = [];
    nodes.forEach((n, i) => {
      n.connections.forEach((j) => {
        if (j > i) {
          const mid = new THREE.Vector3().addVectors(n.pos, nodes[j].pos).multiplyScalar(0.5);
          pts.push(mid.x, mid.y, mid.z);
        }
      });
    });
    return new Float32Array(pts);
  }, [nodes]);

  // Per-particle phase offsets
  const phases = useMemo(() => {
    const n = midpoints.length / 3;
    const arr = new Float32Array(n);
    for (let i = 0; i < n; i++) arr[i] = Math.random() * Math.PI * 2;
    return arr;
  }, [midpoints]);

  useFrame((state) => {
    if (!pointRef.current) return;
    const positions = pointRef.current.geometry.attributes.position.array as Float32Array;
    const t = state.clock.elapsedTime;
    const count = positions.length / 3;

    for (let i = 0; i < count; i++) {
      const offset = isProcessing
        ? (Math.sin(t * 2 + phases[i]) * 0.5 + 0.5) * 0.8 + 0.1
        : (Math.sin(t * 0.6 + phases[i]) * 0.5 + 0.5) * 0.4 + 0.05;
      positions[i * 3] = midpoints[i * 3];
      positions[i * 3 + 1] = midpoints[i * 3 + 1] + (offset - 0.5) * 0.6;
      positions[i * 3 + 2] = midpoints[i * 3 + 2];
    }
    pointRef.current.geometry.attributes.position.needsUpdate = true;
    pointRef.current.geometry.setDrawRange(0, count);
  });

  return (
    <points ref={pointRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[midpoints.slice(), 3]}
          count={midpoints.length / 3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.12}
        color={color}
        transparent
        opacity={isProcessing ? 0.8 : 0.2}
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
function NetworkScene({ isProcessing, insightCount }: AINetwork3DProps) {
  const theme = useThreeTheme();
  const accentColor = useMemo(() => new THREE.Color(theme.accent), [theme.accent]);
  const secondaryColor = useMemo(() => new THREE.Color(theme.secondary), [theme.secondary]);

  const nodeCount = Math.min(24 + (insightCount || 0) * 2, 50);

  const nodes = useMemo(() => {
    const result: NodeData[] = [];
    for (let i = 0; i < nodeCount; i++) {
      const pos = new THREE.Vector3(
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 6,
        (Math.random() - 0.5) * 6
      );
      result.push({ pos, connections: [] });
    }

    // Connect nearby nodes
    for (let i = 0; i < result.length; i++) {
      for (let j = i + 1; j < result.length; j++) {
        if (result[i].pos.distanceTo(result[j].pos) < 6) {
          result[i].connections.push(j);
          result[j].connections.push(i);
        }
      }
      // Ensure at least one connection
      if (result[i].connections.length === 0 && result.length > 1) {
        const target = i === 0 ? 1 : 0;
        result[i].connections.push(target);
        result[target].connections.push(i);
      }
    }
    return result;
  }, [nodeCount]);

  return (
    <>
      {/* Ambient + directional for soft lighting */}
      <ambientLight intensity={0.3} />
      <directionalLight position={[5, 10, 5]} intensity={0.6} />
      <pointLight position={[-5, -5, 5]} intensity={0.4} color={secondaryColor} />

      {/* Subtle fog for depth */}
      <fog attach="fog" args={['#000000', 12, 25]} />

      {/* Particle background */}
      <Particles count={200} />

      {/* Edges */}
      <Edges nodes={nodes} color={accentColor} isProcessing={!!isProcessing} />

      {/* Nodes */}
      {nodes.map((node, i) => (
        <NetworkNode key={i} node={node} color={i % 2 === 0 ? accentColor : secondaryColor} isProcessing={!!isProcessing} />
      ))}

      {/* Data-flow particles */}
      <DataFlowParticles nodes={nodes} color={accentColor} isProcessing={!!isProcessing} />
    </>
  );
}

// ---------------------------------------------------------------------------
// Public component
// ---------------------------------------------------------------------------
export default function AINetwork3D(props: AINetwork3DProps) {
  return (
    <Canvas
      camera={{ position: [0, 0, 12], fov: 50 }}
      dpr={[1, 1.5]}
      gl={{ alpha: true, antialias: true }}
      style={{ background: 'transparent' }}
    >
      <NetworkScene {...props} />
    </Canvas>
  );
}
