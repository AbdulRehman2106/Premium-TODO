"use client";

import { motion } from "framer-motion";
import { Layout, Zap, Shield, CheckCircle2, BarChart3, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

const bentoItems = [
  { title: "Intuitive Workspace", icon: Layout, desc: "Clean, distraction-free interface.", className: "md:col-span-2" },
  { title: "Lightning Fast", icon: Zap, desc: "Zero-latency interactions." },
  { title: "Secure by Default", icon: Shield, desc: "Enterprise-grade security." },
  { title: "Advanced Tracking", icon: CheckCircle2, desc: "Powerful filters and automated workflows.", className: "md:col-span-2" },
  { title: "Team Velocity", icon: BarChart3, desc: "Visual progress tracking." },
];

export function BentoGrid() {
  return (
    <section className="py-24 container px-6">
      <div className="mx-auto max-w-2xl text-center mb-16">
        <h2 className="text-4xl font-bold tracking-tight mb-4">Built for speed & precision</h2>
        <p className="text-xl text-muted-foreground">Everything you need to ship faster.</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[250px]">
        {bentoItems.map((item, i) => (
          <motion.div 
            key={i}
            whileHover={{ y: -5, scale: 1.01 }}
            className={cn(
              "rounded-3xl border bg-card p-8 flex flex-col justify-between overflow-hidden relative shadow-sm hover:shadow-xl transition-all",
              item.className
            )}
          >
            <div className="z-10">
              <item.icon className="h-8 w-8 text-primary mb-4" />
              <h3 className="text-2xl font-semibold">{item.title}</h3>
              <p className="mt-2 text-muted-foreground">{item.desc}</p>
            </div>
            <div className="absolute right-0 bottom-0 w-32 h-32 bg-primary/5 rounded-tl-full blur-2xl" />
          </motion.div>
        ))}
      </div>
    </section>
  );
}
