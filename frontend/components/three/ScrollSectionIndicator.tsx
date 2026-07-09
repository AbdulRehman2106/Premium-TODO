'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Section {
  id: string;
  label: string;
}

interface ScrollSectionIndicatorProps {
  sections: Section[];
}

export default function ScrollSectionIndicator({ sections }: ScrollSectionIndicatorProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  const getSectionPositions = useCallback(() => {
    return sections.map((s) => {
      const el = document.getElementById(s.id);
      if (!el) return 0;
      return el.offsetTop;
    });
  }, [sections]);

  const handleScroll = useCallback(() => {
    const offsets = getSectionPositions();
    const scrollY = window.scrollY + window.innerHeight / 3;
    let active = 0;
    for (let i = offsets.length - 1; i >= 0; i--) {
      if (scrollY >= offsets[i]) {
        active = i;
        break;
      }
    }
    setActiveIndex(active);
  }, [getSectionPositions]);

  useEffect(() => {
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [handleScroll]);

  const scrollTo = (index: number) => {
    const offsets = getSectionPositions();
    const el = document.getElementById(sections[index].id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <nav className="fixed right-6 top-1/2 -translate-y-1/2 z-50 flex flex-col items-center gap-3">
      {sections.map((section, i) => (
        <button
          key={section.id}
          onClick={() => scrollTo(i)}
          className="relative flex items-center justify-center w-8 h-8 group"
          aria-label={`Scroll to ${section.label}`}
        >
          <motion.div
            className={`rounded-full transition-colors duration-300 ${
              i === activeIndex
                ? 'w-3 h-3 bg-primary'
                : 'w-2 h-2 bg-muted-foreground/40 group-hover:bg-muted-foreground/70'
            }`}
            animate={{
              scale: i === activeIndex ? [1, 1.3, 1] : 1,
            }}
            transition={{ duration: 0.4, ease: 'easeInOut' }}
          />
          <AnimatePresence>
            {i === activeIndex && (
              <motion.div
                className="absolute inset-0 rounded-full border border-primary"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1.4, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'easeOut' }}
              />
            )}
          </AnimatePresence>
          <span className="absolute right-full mr-3 text-xs text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
            {section.label}
          </span>
        </button>
      ))}
    </nav>
  );
}
