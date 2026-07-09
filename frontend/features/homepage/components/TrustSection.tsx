"use client";

import { motion } from "framer-motion";
import { Star, ShieldCheck, Lock } from "lucide-react";

const logos = ["Vercel", "Linear", "Notion", "Arc", "ClickUp", "Framer", "GitHub", "Stripe"];
const reviews = [
  { name: "Alex R.", text: "TaskForge changed how we ship products." },
  { name: "Jamie L.", text: "Unmatched speed and design polish." },
  { name: "Sam K.", text: "Finally, a tool that respects my focus." },
];

export function TrustSection() {
  return (
    <section className="py-24 bg-background">
      <div className="container px-6">
        <h2 className="text-center text-sm font-semibold text-muted-foreground uppercase tracking-widest mb-12">Trusted by world-class teams</h2>
        
        {/* Logo Marquee */}
        <div className="w-full overflow-hidden mb-24">
          <motion.div 
            className="flex gap-16 whitespace-nowrap"
            animate={{ x: ["0%", "-50%"] }}
            transition={{ duration: 30, ease: "linear", repeat: Infinity }}
          >
            {[...logos, ...logos].map((logo, i) => (
              <span key={i} className="text-3xl font-extrabold text-foreground/20 hover:text-foreground transition-colors">
                {logo}
              </span>
            ))}
          </motion.div>
        </div>

        {/* Trust Badges & Reviews */}
        <div className="grid md:grid-cols-3 gap-8">
          <div className="flex flex-col items-center p-6 bg-muted/20 rounded-3xl">
            <Lock className="h-10 w-10 text-primary mb-4" />
            <h3 className="font-bold">SOC2 Compliant</h3>
          </div>
          <div className="flex flex-col items-center p-6 bg-muted/20 rounded-3xl">
            <ShieldCheck className="h-10 w-10 text-primary mb-4" />
            <h3 className="font-bold">End-to-End Encrypted</h3>
          </div>
          <div className="flex flex-col items-center p-6 bg-muted/20 rounded-3xl">
            <Star className="h-10 w-10 text-yellow-500 mb-4" />
            <h3 className="font-bold">4.9/5 Rating</h3>
          </div>
        </div>
      </div>
    </section>
  );
}
