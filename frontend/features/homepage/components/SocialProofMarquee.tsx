"use client";

import { motion } from "framer-motion";

const logos = ["Vercel", "Linear", "Notion", "Arc", "ClickUp", "Framer"];

export function SocialProofMarquee() {
  return (
    <div className="w-full overflow-hidden border-y bg-background py-8">
      <motion.div 
        className="flex gap-16 whitespace-nowrap"
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: 20, ease: "linear", repeat: Infinity }}
      >
        {[...logos, ...logos].map((logo, i) => (
          <motion.span
            key={i}
            className="inline-block text-2xl font-bold text-muted-foreground opacity-50"
            style={{ perspective: 800, transformStyle: "preserve-3d" }}
            whileHover={{
              rotateX: 8,
              rotateY: -12,
              scale: 1.15,
              opacity: 0.85,
              transition: { type: "spring", stiffness: 300, damping: 15 },
            }}
          >
            {logo}
          </motion.span>
        ))}
      </motion.div>
    </div>
  );
}
