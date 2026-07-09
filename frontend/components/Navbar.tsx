"use client";

import React, { useState } from 'react';
import Image from 'next/image';
import { Sun, Moon, LogIn, ChevronDown, Sparkles, Palette, LogOut, LayoutDashboard } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useRouter, usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '@/stores/authStore';

export const Navbar: React.FC = () => {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const isDashboardRoute = pathname ? pathname.startsWith('/dashboard') : false;

  const { token, isGuest, logout } = useAuthStore();
  const isLoggedIn = !!token || isGuest;

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <nav className="fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-8 py-5 bg-background/60 backdrop-blur-2xl border-b border-white/5 shadow-glass">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
            <Sparkles className="text-gray-500 w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-foreground tracking-tighter font-display uppercase italic opacity-50">TODO</h1>
        </div>
      </nav>
    );
  }

  const themes = [
    { id: 'neon', name: 'Neon Tech', color: 'from-cyan-400 via-blue-500 to-purple-600' },
    { id: 'sunset', name: 'Electric Sunset', color: 'from-pink-500 via-purple-500 to-orange-500' },
    { id: 'emerald', name: 'Cyber Emerald', color: 'from-green-400 via-emerald-600 to-teal-800' },
    { id: 'frost', name: 'Frost Nova', color: 'from-blue-200 via-cyan-400 to-indigo-500' },
    { id: 'cyberpunk', name: 'Cyberpunk', color: 'from-yellow-300 via-green-400 to-pink-500' },
    { id: 'midnight', name: 'Midnight', color: 'from-purple-400 via-cyan-400 to-red-400' },
    { id: 'multi-color', name: 'Multi-Color', color: 'from-[#FF007F] via-[#00D2FF] to-[#FACC15]' },
    { id: 'glass', name: 'Glassmorphism', color: 'from-white/20 via-white/40 to-white/20' },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-8 py-5 bg-background/60 backdrop-blur-2xl border-b border-white/5 shadow-glass">
      <div className="flex items-center gap-3" onClick={() => router.push('/')} style={{ cursor: 'pointer' }}>
        <motion.div
          whileHover={{ rotate: 180 }}
          className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg shadow-primary/20"
        >
          <Sparkles className="text-white w-6 h-6" />
        </motion.div>
        <h1 className="text-2xl font-bold text-foreground tracking-tighter font-display uppercase italic flex items-center">
          <span className="text-chrome drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]">PREMIUM</span>
          <span className="ml-2 text-multi-tone text-glow brightness-125">TODO</span>
        </h1>
      </div>

      <div className="flex items-center gap-6">
        {/* Theme Dropdown */}
        <div className="relative">
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 transition-all text-[10px] font-bold uppercase tracking-widest text-gray-300 hover:text-white group"
          >
            <Palette className="w-3.5 h-3.5 text-primary group-hover:animate-bounce" />
            <span>{themes.find(t => t.id === theme)?.name || theme}</span>
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isMenuOpen ? 'rotate-180' : ''}`} />
          </button>

          <AnimatePresence>
            {isMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute top-full right-0 mt-3 w-56 p-2 bg-black/90 backdrop-blur-3xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden"
              >
                {themes.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => {
                      setTheme(t.id);
                      setIsMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all mb-1 last:mb-0 ${
                      theme === t.id ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <span className="text-[10px] font-bold uppercase tracking-tight">{t.name}</span>
                    <div className={`w-3 h-3 rounded-full bg-gradient-to-r ${t.color}`} />
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {!isLoggedIn ? (
          <button
            onClick={() => router.push('/login')}
            className="glow-button flex items-center gap-2 px-6 py-2.5 rounded-full text-black font-black text-xs uppercase tracking-widest hover:opacity-100 transition-all active:scale-95"
            style={{
                '--btn-gradient': 'var(--gradient-text)',
                background: 'var(--btn-gradient)'
            } as React.CSSProperties}
          >
            <LogIn className="w-4 h-4" />
            <span>Login</span>
          </button>
        ) : (
          <div className="flex items-center gap-4">
             {!isDashboardRoute && (
                <button
                    onClick={() => router.push('/dashboard')}
                    className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 transition-all text-[10px] font-bold uppercase tracking-widest text-gray-300 hover:text-white"
                >
                    <LayoutDashboard className="w-3.5 h-3.5" />
                    <span>Dashboard</span>
                </button>
             )}
             <button
                onClick={() => {
                  logout();
                  router.push('/');
                }}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 transition-all text-[10px] font-bold uppercase tracking-widest text-red-400 hover:text-red-300"
            >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
            </button>
          </div>
        )}
      </div>

      {/* Close menu when clicking outside */}
      {isMenuOpen && <div className="fixed inset-0 z-[-1]" onClick={() => setIsMenuOpen(false)} />}
    </nav>
  );
};
