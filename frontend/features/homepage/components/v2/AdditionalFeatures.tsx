"use client";

import { motion } from "framer-motion";
import { Bot, Sparkles, TrendingUp } from "lucide-react";

export function AIInsightsTeaser() {
  return (
    <div className="relative p-8 rounded-[2rem] overflow-hidden glass border-primary/20 neon-shadow group">
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-1000" />
      
      <div className="flex items-center gap-4 mb-6">
        <div className="h-12 w-12 rounded-2xl bg-primary/20 flex items-center justify-center">
          <Bot className="text-primary h-6 w-6" />
        </div>
        <div>
          <span className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Neural Engine active</span>
          <h5 className="font-bold text-lg">AI Productivity Insight</h5>
        </div>
      </div>

      <p className="text-muted-foreground mb-6 leading-relaxed italic">
        "Morning productivity spike detected. Optimal focus window between 9:00 AM and 11:30 AM. Automated scheduling initiated."
      </p>

      <div className="flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-yellow-500" />
        <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Confidence Level: 98%</span>
      </div>
    </div>
  );
}

export function FeaturesGrid() {
  const features = [
    { title: "3D Card Physics", desc: "Interact with tasks like physical objects." },
    { title: "Neural NLP", desc: "Instant intent parsing with 99% accuracy." },
    { title: "Dynamic Themes", desc: "7+ atmospheric presets for any mood." },
    { title: "Global Sync", desc: "Zero-latency data synchronization." },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {features.map((f, i) => (
        <div key={i} className="glass p-8 rounded-3xl border-white/5 hover:border-primary/50 hover:bg-primary/5 transition-all group">
          <h6 className="font-bold uppercase tracking-tight mb-2 group-hover:text-primary transition-colors">{f.title}</h6>
          <p className="text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
        </div>
      ))}
    </div>
  );
}
