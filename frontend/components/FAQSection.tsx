"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus, ChevronDown } from 'lucide-react';

const FAQS = [
  {
    q: "How does the 3D workspace improve productivity?",
    a: "Our spatial intelligence core helps map tasks to your cognitive memory. Instead of a flat list, you navigate a 3D environment where priority is physically represented by depth, scale, and lighting."
  },
  {
    q: "Is my data secure in the cloud?",
    a: "Yes. We use enterprise-grade end-to-end encryption. Your data is synced across nodes but only your keys can decrypt the 3D mesh structure of your tasks."
  },
  {
    q: "Can I integrate with other tools?",
    a: "We currently support direct sync with Google Calendar, Outlook, and Slack. More integrations are added to our Neural Engine monthly."
  },
  {
    q: "Do I need a high-end GPU?",
    a: "No. Our engine is optimized for WebGL and works smoothly on most modern browsers, including tablets and mobile devices."
  }
];

const FAQItem = ({ q, a, index }: { q: string, a: string, index: number }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="mb-4"
    >
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full text-left p-6 rounded-2xl border transition-all duration-300 ${
          isOpen ? 'bg-white/5 border-primary/50 shadow-[0_0_20px_rgba(0,238,255,0.1)]' : 'bg-transparent border-white/10 hover:border-white/20'
        }`}
      >
        <div className="flex justify-between items-center">
          <span className="text-lg font-bold text-white tracking-tight">{q}</span>
          <div className={`p-2 rounded-lg ${isOpen ? 'bg-primary text-black' : 'bg-white/5 text-gray-500'}`}>
            {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          </div>
        </div>
        
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <p className="pt-6 text-gray-400 leading-relaxed text-sm border-t border-white/5 mt-4">
                {a}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </button>
    </motion.div>
  );
};

export const FAQSection: React.FC = () => {
  return (
    <section className="py-24 relative overflow-hidden bg-transparent">
      <div className="max-w-4xl mx-auto px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold font-display uppercase italic">
            <span className="text-chrome">Common</span>
            <span className="ml-3 text-multi-tone text-glow">Questions</span>
          </h2>
        </div>

        <div className="space-y-4">
          {FAQS.map((faq, i) => (
            <FAQItem key={i} q={faq.q} a={faq.a} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
};
