"use client";

import Link from "next/link";
import { Globe, MessageSquare, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Footer() {
  return (
    <footer className="border-t border-white/5 bg-background/50 pt-20 pb-12">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-20">
          <div className="space-y-8">
            <Link href="/" className="flex items-center gap-3">
              <div className="h-8 w-8 bg-primary/20 border border-primary/50 rounded-lg flex items-center justify-center">
                <span className="text-primary font-bold text-xs">T</span>
              </div>
              <span className="text-lg font-black italic tracking-tighter chrome-text uppercase">TaskForge</span>
            </Link>
            <p className="text-xs text-muted-foreground uppercase tracking-widest leading-loose">
              Architecting the future of human output. <br /> Built by Intelligence // Powered by 3D Core.
            </p>
          </div>
          
          <div className="space-y-6 text-[10px] font-bold uppercase tracking-[0.3em]">
            <h6 className="text-primary">Ecosystem</h6>
            <ul className="space-y-4 text-muted-foreground">
              <li className="hover:text-foreground transition-colors cursor-pointer text-[10px]">Neural Engine</li>
              <li className="hover:text-foreground transition-colors cursor-pointer text-[10px]">Cloud Sync</li>
              <li className="hover:text-foreground transition-colors cursor-pointer text-[10px]">Security core</li>
            </ul>
          </div>

          <div className="space-y-6 text-[10px] font-bold uppercase tracking-[0.3em]">
            <h6 className="text-primary">Social</h6>
            <div className="flex gap-4">
              <div className="h-10 w-10 glass rounded-xl flex items-center justify-center hover:text-primary transition-all cursor-pointer border border-white/5">
                <Globe className="h-4 w-4" />
              </div>
              <div className="h-10 w-10 glass rounded-xl flex items-center justify-center hover:text-primary transition-all cursor-pointer border border-white/5">
                <MessageSquare className="h-4 w-4" />
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <h6 className="text-[10px] font-bold uppercase tracking-[0.3em] text-primary">Nexus Update</h6>
            <div className="flex gap-2">
              <div className="h-10 flex-1 glass rounded-full px-4 flex items-center text-[10px] text-muted-foreground border-white/5 bg-white/5">
                ENTER_COMM_ADDR...
              </div>
              <Button size="icon" className="rounded-full h-10 w-10 bg-primary/20 border border-primary/50 hover:bg-primary/40 transition-all">
                 <Mail className="h-3 w-3 text-primary" />
              </Button>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between border-t border-white/5 pt-12 gap-6">
          <span className="text-[8px] font-bold uppercase tracking-[0.5em] text-muted-foreground opacity-50">© 2026 NEXUS_PROTOCOL. ALL RIGHTS RESERVED.</span>
          <div className="flex gap-6 opacity-30 grayscale hover:opacity-100 hover:grayscale-0 transition-all cursor-crosshair items-center">
             <span className="text-[8px] font-bold uppercase tracking-[0.5em]">SYSTEM_STABLE</span>
             <div className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
          </div>
        </div>
      </div>
    </footer>
  );
}
