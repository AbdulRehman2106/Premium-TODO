"use client";

import { motion } from "framer-motion";
import { Camera, Layers, PlayCircle, MousePointer2 } from "lucide-react";
import { cn } from "@/lib/utils";

const steps = [
  {
    id: "01",
    title: "Capture Instantly",
    desc: "Speak, type, or visualize. Our NLP core parses intent in real-time.",
    icon: Camera,
    color: "from-blue-500/20 to-transparent"
  },
  {
    id: "02",
    title: "Visualize in 3D",
    desc: "Tasks become physical entities in your immersive workspace.",
    icon: Layers,
    color: "from-primary/20 to-transparent"
  },
  {
    id: "03",
    title: "Focus & Execute",
    desc: "Advanced neural prioritization keeps you in the flow state.",
    icon: PlayCircle,
    color: "from-accent/20 to-transparent"
  }
];

export function WorkflowSection() {
  return (
    <section id="process" className="py-32 relative overflow-hidden">
      <div className="container mx-auto px-6">
        <div className="mb-20">
          <h2 className="text-sm font-bold uppercase tracking-[0.4em] text-primary mb-4">The Process</h2>
          <h3 className="text-4xl font-extrabold italic uppercase chrome-text tracking-tighter">Cinematic Workflow</h3>
        </div>

        <div className="grid md:grid-cols-3 gap-12 relative">
          {/* Background Connecting Line */}
          <div className="hidden md:block absolute top-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent -z-10" />

          {steps.map((step, i) => (
            <motion.div 
              key={step.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.2 }}
              className="group relative"
            >
              <div className={cn(
                "h-20 w-20 rounded-2xl bg-gradient-to-br border border-white/10 flex items-center justify-center mb-8 neon-shadow group-hover:rotate-12 transition-all duration-500",
                step.color
              )}>
                <step.icon className="h-10 w-10 text-primary group-hover:text-white transition-colors" />
              </div>
              <span className="absolute -top-4 -left-4 text-6xl font-black italic opacity-5 tracking-tighter">{step.id}</span>
              <h4 className="text-2xl font-bold uppercase tracking-tight mb-4 group-hover:text-primary transition-colors">{step.title}</h4>
              <p className="text-muted-foreground leading-relaxed">{step.desc}</p>
              
              <div className="mt-8 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity translate-x-[-10px] group-hover:translate-x-0 duration-300">
                <span className="text-[10px] font-bold uppercase tracking-widest text-primary">Discover Module</span>
                <MousePointer2 className="h-3 w-3 text-primary" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
