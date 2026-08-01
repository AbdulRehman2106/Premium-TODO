"use client";
import { useRef, useEffect, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

function MorphingGlobe({ scrollRatio }: { scrollRatio: number }) {
  const meshRef = useRef<THREE.Mesh>(null!);
  const targetRot = useRef(0);
  const targetScl = useRef(1);
  const targetVec = useRef(new THREE.Vector3(1, 1, 1));

  useEffect(() => {
    targetRot.current = scrollRatio * Math.PI * 2;
    targetScl.current = 1 + scrollRatio * 0.3;
    targetVec.current.set(targetScl.current, targetScl.current, targetScl.current);
  }, [scrollRatio]);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    meshRef.current.rotation.x += (targetRot.current * 0.3 - meshRef.current.rotation.x) * delta * 2;
    meshRef.current.rotation.y += delta * 0.5;
    meshRef.current.scale.lerp(targetVec.current, delta * 2);
  });

  return (
    <mesh ref={meshRef}>
      <icosahedronGeometry args={[1.5, 1]} />
      <meshStandardMaterial
        color="#6366f1"
        emissive="#6366f1"
        emissiveIntensity={0.3 + scrollRatio * 0.5}
        wireframe
        transparent
        opacity={0.6 + scrollRatio * 0.3}
      />
    </mesh>
  );
}

export function DashboardScroll3D() {
  const [scrollRatio, setScrollRatio] = useState(0);

  useEffect(() => {
    const main = document.querySelector("main");
    if (!main) return;
    const onScroll = () => {
      const max = main.scrollHeight - main.clientHeight;
      setScrollRatio(max > 0 ? main.scrollTop / max : 0);
    };
    main.addEventListener("scroll", onScroll, { passive: true });
    return () => main.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="fixed bottom-24 right-6 w-24 h-24 z-40 pointer-events-none opacity-30">
      <Canvas dpr={[0.5, 1]} camera={{ position: [0, 0, 5] }}>
        <ambientLight intensity={0.5} />
        <pointLight position={[2, 2, 2]} />
        <MorphingGlobe scrollRatio={scrollRatio} />
      </Canvas>
    </div>
  );
}
