"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Terminal, Cpu, Network } from "lucide-react";
import AITerminal3D from "@/components/three/AITerminal3D";

export function AITerminal() {
  const [logs, setLog] = useState<string[]>([]);
  const [meshProgress, setMeshProgress] = useState(0);
  const [neuralProgress, setNeuralProgress] = useState(0);

  useEffect(() => {
    const messages = [
      "> Initialize AI_Terminal_v1.0...",
      "> Booting neural engine...",
      "> Connect to 3D Core...",
      "> Optimizing 100+ feature mesh...",
      "> NLP parser: active",
      "> Ready for interaction."
    ];

    let i = 0;
    const interval = setInterval(() => {
      if (i < messages.length) {
        setLog(prev => [...prev, messages[i]]);
        i++;
      } else {
        clearInterval(interval);
      }
    }, 1500);

    const progressInterval = setInterval(() => {
      setMeshProgress(p => (p >= 100 ? 0 : p + Math.random() * 5));
      setNeuralProgress(p => (p >= 100 ? 0 : p + Math.random() * 3));
    }, 200);

    return () => {
      clearInterval(interval);
      clearInterval(progressInterval);
    };
  }, []);

  return (
    <div className="glass rounded-3xl p-6 font-mono text-xs overflow-hidden relative border-primary/20 neon-shadow">
      {/* 3D terminal visualization background */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <AITerminal3D progress={meshProgress} logs={logs} />
      </div>

      {/* Content layer (above 3D) */}
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4 border-b border-primary/20 pb-2">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-primary" />
            <span className="text-primary font-bold uppercase tracking-wider">AI_Terminal_v1.0</span>
          </div>
          <div className="flex gap-1">
            <div className="h-2 w-2 rounded-full bg-red-500/50" />
            <div className="h-2 w-2 rounded-full bg-yellow-500/50" />
            <div className="h-2 w-2 rounded-full bg-green-500/50" />
          </div>
        </div>

        <div className="space-y-2 h-40 overflow-y-auto mb-6 scrollbar-hide">
          {logs.map((log, i) => (
            <motion.p
              key={i}
              initial={{ opacity: 0, x: -5 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-primary/80"
            >
              {log}
            </motion.p>
          ))}
        </div>

        <div className="space-y-4 border-t border-primary/20 pt-4">
          <div className="space-y-1">
            <div className="flex justify-between uppercase text-[10px] text-muted-foreground">
              <span>3D Mesh Processing</span>
              <span>{Math.floor(meshProgress)}%</span>
            </div>
            <div className="h-1 w-full bg-primary/10 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-primary"
                style={{ width: `${meshProgress}%` }}
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between uppercase text-[10px] text-muted-foreground">
              <span>Neural Weight Update</span>
              <span>{Math.floor(neuralProgress)}%</span>
            </div>
            <div className="h-1 w-full bg-accent/10 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-accent"
                style={{ width: `${neuralProgress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Decorative scanline effect */}
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-transparent via-white/5 to-transparent h-20 w-full animate-scanline" />
      </div>
    </div>
  );
}
