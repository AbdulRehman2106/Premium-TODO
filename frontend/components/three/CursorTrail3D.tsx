"use client";

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useThreeTheme } from '@/lib/threeTheme';

const PARTICLE_COUNT = 50;

interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
}

export const CursorTrail3D: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const theme = useThreeTheme();
  const themeRef = useRef(theme);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(
      -window.innerWidth / 2,
      window.innerWidth / 2,
      window.innerHeight / 2,
      -window.innerHeight / 2,
      -100,
      100,
    );

    // Initialize particle state
    const particles: Particle[] = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push({ x: 0, y: 0, z: 0, vx: 0, vy: 0, life: 1, maxLife: 1, size: 0 });
    }

    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const sizes = new Float32Array(PARTICLE_COUNT);

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const material = new THREE.PointsMaterial({
      color: new THREE.Color(themeRef.current.accent),
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: false,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    let writeIdx = 0;
    let prevMouse = { x: 0, y: 0 };
    let prevTime = performance.now();
    let currentColorHex = themeRef.current.accent;

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.x = e.clientX - window.innerWidth / 2;
      mouseRef.current.y = -(e.clientY - window.innerHeight / 2);
    };

    const handleResize = () => {
      renderer.setSize(window.innerWidth, window.innerHeight);
      camera.left = -window.innerWidth / 2;
      camera.right = window.innerWidth / 2;
      camera.top = window.innerHeight / 2;
      camera.bottom = -window.innerHeight / 2;
      camera.updateProjectionMatrix();
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('resize', handleResize);

    // Hide default cursor on canvas only
    canvas.style.cursor = 'none';

    let animId = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);

      const now = performance.now();
      const dt = Math.min((now - prevTime) / 1000, 0.05);
      prevTime = now;

      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;
      const speed = Math.hypot(mx - prevMouse.x, my - prevMouse.y);
      prevMouse = { x: mx, y: my };

      // Emit particles when cursor moves
      if (speed > 1) {
        const emitCount = Math.min(Math.floor(speed / 3) + 1, 3);
        for (let e = 0; e < emitCount; e++) {
          const idx = writeIdx % PARTICLE_COUNT;
          const p = particles[idx];
          p.x = mx + (Math.random() - 0.5) * 4;
          p.y = my + (Math.random() - 0.5) * 4;
          p.z = (Math.random() - 0.5) * 2;
          p.vx = (Math.random() - 0.5) * 20;
          p.vy = (Math.random() - 0.5) * 20 - 5;
          p.life = 0;
          p.maxLife = 0.4 + Math.random() * 0.4;
          p.size = 3 + Math.random() * 5;
          writeIdx++;
        }
      }

      // Update particles
      const posArray = positions;
      const sizeArray = sizes;
      let maxAlpha = 0;

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const p = particles[i];
        if (p.life < p.maxLife) {
          p.life += dt;
          const progress = p.life / p.maxLife;
          const alpha = 1 - progress;

          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vx *= 0.97;
          p.vy *= 0.97;

          posArray[i * 3] = p.x;
          posArray[i * 3 + 1] = p.y;
          posArray[i * 3 + 2] = p.z;
          sizeArray[i] = p.size * alpha;

          if (alpha > maxAlpha) maxAlpha = alpha;
        } else {
          posArray[i * 3 + 1] = -9999;
          sizeArray[i] = 0;
        }
      }

      // Reactively update theme color
      if (themeRef.current.accent !== currentColorHex) {
        currentColorHex = themeRef.current.accent;
        material.color.set(currentColorHex);
      }

      geometry.attributes.position.needsUpdate = true;
      geometry.attributes.size.needsUpdate = true;
      material.opacity = 0.1 + maxAlpha * 0.6;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      geometry.dispose();
      material.dispose();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none z-[9998]"
    />
  );
};
