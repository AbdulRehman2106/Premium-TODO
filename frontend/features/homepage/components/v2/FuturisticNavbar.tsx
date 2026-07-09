"use client";

import React from "react";
import { useTheme } from "next-themes";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Palette, LogIn, ChevronDown, Sparkles } from "lucide-react";
import Link from "next/link";
import { THEMES, Theme } from "@/themes";

export function FuturisticNavbar() {
  const { setTheme } = useTheme();

  return (
    <nav className="fixed top-0 z-[100] w-full border-b border-white/5 bg-background/20 backdrop-blur-2xl">
      <div className="container mx-auto flex h-20 items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-3">
          <div className="h-10 w-10 bg-primary/20 border border-primary/50 rounded-xl flex items-center justify-center neon-shadow">
             <Sparkles className="text-primary h-6 w-6" />
          </div>
          <span className="text-2xl font-black italic tracking-tighter uppercase premium-text-gradient premium-glow">
            TaskForge
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          <Link href="#process" className="text-sm font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">Process</Link>
          <Link href="#analytics" className="text-sm font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">Analytics</Link>
          <Link href="#terminal" className="text-sm font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">AI Core</Link>
        </div>

        <div className="flex items-center gap-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="glass rounded-full px-4 gap-2 hover:bg-primary/20 transition-all border-primary/20">
                <Palette className="h-4 w-4 text-primary" />
                <span className="hidden sm:inline font-bold uppercase text-[10px] tracking-widest">Atmosphere</span>
                <ChevronDown className="h-3 w-3 opacity-50" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="glass rounded-2xl p-2 min-w-[200px] border-primary/20">
              {THEMES.map((t: Theme) => (
                <DropdownMenuItem 
                  key={t.id} 
                  onClick={() => setTheme(t.id)}
                  className="rounded-xl gap-3 cursor-pointer focus:bg-primary/20 group"
                >
                  <span className="text-lg">{t.icon}</span>
                  <span className="font-bold uppercase text-[10px] tracking-widest group-hover:text-primary transition-colors">{t.displayName}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <Button size="sm" className="bg-gradient-to-r from-primary to-accent rounded-full font-bold uppercase text-[10px] tracking-[0.2em] px-6 h-10 shadow-lg hover:shadow-primary/50 hover:scale-105 transition-all">
            <LogIn className="mr-2 h-3 w-3" />
            Launch
          </Button>
        </div>
      </div>
    </nav>
  );
}
