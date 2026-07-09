"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const headlineVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05, delayChildren: 0.2 },
  },
};

const charVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export function AuroraHero() {
  const text = "The productivity tool for high-performing teams";
  const words = text.split(" ");

  return (
    <section className="relative flex min-h-[80vh] items-center justify-center overflow-hidden px-6">
      {/* Aurora Mesh Gradient */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <div className="absolute -top-[20%] -left-[10%] h-[600px] w-[600px] rounded-full bg-primary/20 blur-[120px] animate-pulse" />
        <div className="absolute top-[20%] -right-[10%] h-[500px] w-[500px] rounded-full bg-accent/20 blur-[100px] animate-pulse delay-1000" />
      </div>

      <motion.div
        variants={headlineVariants}
        initial="hidden"
        animate="visible"
        className="relative z-10 mx-auto max-w-3xl text-center"
      >
        <motion.h1 className="text-5xl font-extrabold tracking-tight sm:text-7xl mb-8">
          {words.map((word, i) => (
            <motion.span key={i} className="inline-block mr-3" variants={charVariants}>
              {word}
            </motion.span>
          ))}
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.5 }}
          className="text-xl text-muted-foreground mb-10"
        >
          TaskForge combines speed, beauty, and precision. Build your workflow with a platform that feels like it was designed for you.
        </motion.p>
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1, duration: 0.5 }}
        >
          <Button size="lg" className="rounded-full h-14 px-10 text-lg shadow-2xl hover:scale-105 transition-transform" asChild>
            <Link href="/dashboard">
              Get Started for Free <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </motion.div>
      </motion.div>
    </section>
  );
}
