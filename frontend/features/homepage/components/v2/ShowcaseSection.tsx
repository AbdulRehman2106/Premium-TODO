"use client";

import { motion } from "framer-motion";
import { Bot, Zap, Globe, MessageSquare, Mail } from "lucide-react";
import { Canvas } from "@react-three/fiber";
import { Float, TorusKnot, Environment, ContactShadows } from "@react-three/drei";

function Entity3D() {
  return (
    <>
      <Float speed={1.5} rotationIntensity={2} floatIntensity={2}>
        <TorusKnot args={[1, 0.25, 128, 16]}>
          <meshStandardMaterial color="hsl(var(--primary))" roughness={0.1} metalness={0.8} />
        </TorusKnot>
      </Float>
      <ContactShadows position={[0, -2, 0]} opacity={0.5} scale={10} blur={2.5} far={4} />
      <Environment preset="city" />
    </>
  );
}

export function ShowcaseSection() {
  return (
    <section id="analytics" className="py-32 relative overflow-hidden bg-muted/10">
      <div className="container mx-auto px-6 grid lg:grid-cols-2 gap-16 items-center">
        <div className="relative h-[500px] glass rounded-[3rem] overflow-hidden neon-shadow">
          <Canvas camera={{ position: [0, 0, 5], fov: 45 }}>
            <ambientLight intensity={0.5} />
            <pointLight position={[10, 10, 10]} />
            <Entity3D />
          </Canvas>
          <div className="absolute bottom-8 left-8 glass p-4 rounded-2xl flex items-center gap-4">
             <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
             <span className="text-[10px] font-bold uppercase tracking-widest">Real-time Entity Rendering</span>
          </div>
        </div>

        <div className="space-y-8">
          <h3 className="text-sm font-bold uppercase tracking-[0.4em] text-accent">Immersive Analytics</h3>
          <h4 className="text-5xl font-black uppercase italic tracking-tighter leading-none premium-text-gradient premium-glow">
            Visualize Your <br /> Cognitive Momentum
          </h4>
          <p className="text-lg text-muted-foreground leading-relaxed">
            Data is no longer static. In TaskForge, your productivity metrics are physical entities that evolve as you ship. Experience zero-gravity task management.
          </p>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="glass p-6 rounded-3xl border-primary/10 neon-shadow">
              <Zap className="h-6 w-6 text-primary mb-4" />
              <span className="block text-2xl font-bold italic">99.9%</span>
              <span className="text-[10px] uppercase font-bold tracking-wider opacity-50">Sync Uptime</span>
            </div>
            <div className="glass p-6 rounded-3xl border-accent/10 neon-shadow">
              <Bot className="h-6 w-6 text-accent mb-4" />
              <span className="block text-2xl font-bold italic">AI Core</span>
              <span className="text-[10px] uppercase font-bold tracking-wider opacity-50">Neural Powered</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
