"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export const Tile = ({ children, className }: { children: React.ReactNode, className?: string }) => (
  <motion.div 
    className={cn("glass rounded-3xl p-6 border border-white/5", className)} 
    whileHover={{ scale: 1.01 }}
    transition={{ type: "spring", stiffness: 300 }}
  >
    {children}
  </motion.div>
);
