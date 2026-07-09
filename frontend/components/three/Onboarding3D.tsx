"use client";

import React, { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useThreeTheme } from '@/lib/threeTheme';

interface Onboarding3DProps {
  step: number;
  targetSelectors: string[];
}

/* -------------------------------------------------------- */
/*  DOM → NDC helpers                                       */
/* -------------------------------------------------------- */

function getNDC(sel: string): [number, number] | null {
  if (typeof document === 'undefined') return null;
  const el = document.querySelector(sel) as HTMLElement | null;
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return [
    ((r.left + r.width / 2) / window.innerWidth) * 2 - 1,
    -((r.top + r.height / 2) / window.innerHeight) * 2 + 1,
  ];
}

/* Fallback NDC when the selector can't be found */
const FALLBACKS: Record<number, [number, number]> = {
  0: [0, 0],
  1: [-0.55, 0.1],
  2: [0.78, -0.65],
  3: [-0.55, -0.3],
};

function targetNDC(step: number, selectors: string[]): [number, number] {
  const sel = selectors[step];
  if (sel) {
    const p = getNDC(sel);
    if (p) return p;
  }
  return FALLBACKS[step] ?? [0, 0];
}

/* -------------------------------------------------------- */
/*  3D Scene                                                */
/* -------------------------------------------------------- */

const PT_COUNT = 80;
const TRAIL_COUNT = 50;
const COMET_COUNT = 20;

function Scene({ step, selectors }: { step: number; selectors: string[] }) {
  const theme = useThreeTheme();
  const { size } = useThree();
  const aspect = size.width / size.height;

  /* ---- Refs ---- */
  const currentPos = useRef(new THREE.Vector3(0, 0, 0));
  const targetPos = useRef(new THREE.Vector3(0, 0, 0));
  const prevTarget = useRef(new THREE.Vector3(0, 0, 0));
  const pulseRef = useRef<THREE.Mesh>(null!);
  const orbitRef = useRef<THREE.Points>(null!);
  const trailRef = useRef<THREE.Points>(null!);
  const cometRef = useRef<THREE.Points>(null!);
  const time = useRef(0);
  const flyT = useRef(1); // 0→1 lerp progress between steps
  const lastStep = useRef(-1);

  /* ---- Orbit particle buffers ---- */
  const [orbPos, orbCol] = useMemo(() => {
    const pos = new Float32Array(PT_COUNT * 3);
    const col = new Float32Array(PT_COUNT * 3);
    const base = new THREE.Color(theme.accent);
    for (let i = 0; i < PT_COUNT; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.15 + Math.random() * 1.0;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = Math.sin(a) * r;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 0.3;
      const c = base.clone().multiplyScalar(0.2 + Math.random() * 0.8);
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    return [pos, col];
  }, [theme.accent]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---- Trail particle state ---- */
  const trail = useRef({
    pos: new Float32Array(TRAIL_COUNT * 3),
    vel: Array.from({ length: TRAIL_COUNT }, () => new THREE.Vector3()),
    life: new Float32Array(TRAIL_COUNT).fill(1e9),
    maxLife: new Float32Array(TRAIL_COUNT),
  }).current;

  useEffect(() => {
    for (let i = 0; i < TRAIL_COUNT; i++) trail.maxLife[i] = 0.8 + Math.random() * 1.2;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---- Comet particle state ---- */
  const comet = useRef({
    pos: new Float32Array(COMET_COUNT * 3),
    life: new Float32Array(COMET_COUNT).fill(1e9),
    maxLife: new Float32Array(COMET_COUNT),
  }).current;

  useEffect(() => {
    for (let i = 0; i < COMET_COUNT; i++) comet.maxLife[i] = 0.3 + Math.random() * 0.4;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---- Step / resize handler ---- */
  useEffect(() => {
    const [nx, ny] = targetNDC(step, selectors);
    const wx = nx * aspect;
    const wy = ny;

    if (lastStep.current !== step) {
      prevTarget.current.copy(targetPos.current);
      targetPos.current.set(wx, wy, 0);
      flyT.current = 0;
      lastStep.current = step;
    } else {
      /* resize – glide to corrected position */
      prevTarget.current.copy(currentPos.current);
      targetPos.current.set(wx, wy, 0);
      flyT.current = 0;
    }

    if (step === 0 && flyT.current === 0) {
      currentPos.current.copy(targetPos.current);
      flyT.current = 1;
    }
  }, [step, selectors, aspect]);

  /* ---- Animation loop ---- */
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    time.current += dt;

    /* Fly lerp */
    if (flyT.current < 1) {
      flyT.current = Math.min(1, flyT.current + dt * 1.2);
    }
    const t =
      flyT.current < 0.5
        ? 4 * flyT.current * flyT.current * flyT.current
        : 1 - Math.pow(-2 * flyT.current + 2, 3) / 2;
    currentPos.current.lerpVectors(prevTarget.current, targetPos.current, t);

    const cx = currentPos.current.x;
    const cy = currentPos.current.y;

    /* Pulse ring */
    if (pulseRef.current) {
      const s = 0.8 + Math.sin(time.current * 1.8) * 0.25;
      pulseRef.current.scale.set(s, s, s);
      (pulseRef.current.material as THREE.MeshBasicMaterial).opacity =
        0.25 + Math.sin(time.current * 1.8) * 0.15;
      pulseRef.current.position.set(cx, cy, 0);
    }

    /* Orbit particles */
    if (orbitRef.current) {
      const pos = orbitRef.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < PT_COUNT; i++) {
        const a = time.current * 0.12 + (i / PT_COUNT) * Math.PI * 2;
        const r = 0.15 + ((i % 7) / 7) * 1.0;
        pos[i * 3] = Math.cos(a + i * 0.1) * r + cx;
        pos[i * 3 + 1] = Math.sin(a + i * 0.1) * r + cy;
        pos[i * 3 + 2] = Math.sin(time.current + i * 0.3) * 0.15;
      }
      orbitRef.current.geometry.attributes.position.needsUpdate = true;
    }

    /* Trail particles */
    if (trailRef.current) {
      const tPos = trailRef.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < TRAIL_COUNT; i++) {
        trail.life[i] += dt;
        if (trail.life[i] >= trail.maxLife[i]) {
          trail.life[i] = 0;
          trail.maxLife[i] = 0.8 + Math.random() * 1.2;
          trail.pos[i * 3] = cx + (Math.random() - 0.5) * 0.04;
          trail.pos[i * 3 + 1] = cy + (Math.random() - 0.5) * 0.04;
          trail.pos[i * 3 + 2] = 0;
          const ang = Math.random() * Math.PI * 2;
          const spd = 0.2 + Math.random() * 0.4;
          trail.vel[i].set(Math.cos(ang) * spd, Math.sin(ang) * spd, 0);
        }
        trail.vel[i].x += (cx - trail.pos[i * 3]) * 0.004;
        trail.vel[i].y += (cy - trail.pos[i * 3 + 1]) * 0.004;
        trail.vel[i].multiplyScalar(0.97);
        trail.pos[i * 3] += trail.vel[i].x * dt * 4;
        trail.pos[i * 3 + 1] += trail.vel[i].y * dt * 4;
        tPos[i * 3] = trail.pos[i * 3];
        tPos[i * 3 + 1] = trail.pos[i * 3 + 1];
        tPos[i * 3 + 2] = trail.pos[i * 3 + 2];
      }
      trailRef.current.geometry.attributes.position.needsUpdate = true;

      /* Fade trail opacity based on fly progress */
      const pct = Math.min(1, trail.life.reduce((s, v) => s + v, 0) / TRAIL_COUNT / 1.5);
      (trailRef.current.material as THREE.PointsMaterial).opacity =
        0.6 - pct * 0.4;
    }

    /* Comet (fly streak between prev and current target) */
    if (cometRef.current) {
      const fPos = cometRef.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < COMET_COUNT; i++) {
        comet.life[i] += dt;
        if (comet.life[i] >= comet.maxLife[i]) {
          comet.life[i] = 0;
          comet.maxLife[i] = 0.3 + Math.random() * 0.4;
          const p = Math.random() * flyT.current;
          const px =
            prevTarget.current.x +
            (targetPos.current.x - prevTarget.current.x) * p;
          const py =
            prevTarget.current.y +
            (targetPos.current.y - prevTarget.current.y) * p;
          fPos[i * 3] = px + (Math.random() - 0.5) * 0.1;
          fPos[i * 3 + 1] = py + (Math.random() - 0.5) * 0.1;
          fPos[i * 3 + 2] = (Math.random() - 0.5) * 0.1;
        }
      }
      cometRef.current.geometry.attributes.position.needsUpdate = true;

      (cometRef.current.material as THREE.PointsMaterial).opacity =
        0.7 * (1 - flyT.current) + 0.2;
    }
  });

  /* ---- Render ---- */
  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 5, 5]} intensity={0.2} />

      {/* Pulse ring */}
      <mesh ref={pulseRef}>
        <ringGeometry args={[0.35, 0.45, 48]} />
        <meshBasicMaterial
          color={theme.accent}
          transparent
          opacity={0.4}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Expanding glow ring */}
      <mesh position={[0, 0, -0.01]}>
        <ringGeometry args={[0.55, 0.65, 48]} />
        <meshBasicMaterial
          color={theme.glow}
          transparent
          opacity={0.12}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Orbit particles */}
      <points ref={orbitRef} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[orbPos, 3]} />
          <bufferAttribute attach="attributes-color" args={[orbCol, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.025}
          vertexColors
          transparent
          opacity={0.5}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          sizeAttenuation={false}
        />
      </points>

      {/* Trail particles */}
      <points ref={trailRef} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[new Float32Array(TRAIL_COUNT * 3), 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.035}
          color={theme.accent}
          transparent
          opacity={0.5}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          sizeAttenuation={false}
        />
      </points>

      {/* Comet streak particles */}
      <points ref={cometRef} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[new Float32Array(COMET_COUNT * 3), 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.065}
          color={theme.glow}
          transparent
          opacity={0.6}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          sizeAttenuation={false}
        />
      </points>
    </>
  );
}

/* -------------------------------------------------------- */
/*  Public component                                        */
/* -------------------------------------------------------- */

export function Onboarding3D({ step, targetSelectors }: Onboarding3DProps) {
  return (
    <div className="fixed inset-0 pointer-events-none z-[9998]">
      <Canvas
        orthographic
        camera={{
          position: [0, 0, 10],
          near: -100,
          far: 100,
          zoom: 1,
        }}
        dpr={[1, 1.5]}
        gl={{
          antialias: false,
          alpha: true,
          powerPreference: 'high-performance',
        }}
      >
        <Scene step={step} selectors={targetSelectors} />
      </Canvas>
    </div>
  );
}

export default Onboarding3D;
