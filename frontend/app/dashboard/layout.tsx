"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Sidebar } from "@/components/layout/Sidebar";
import { CommandPalette } from "@/components/shared/CommandPalette";
import { OnboardingTour } from "@/components/shared/OnboardingTour";
import { PWABanner } from "@/components/shared/PWABanner";
import { useUIStore } from "@/stores/uiStore";
import { Menu } from "lucide-react";
import { TimeBar } from "@/components/dashboard/TimeBar";
import { Button } from "@/components/ui/button";
import { NotificationManager } from "@/components/dashboard/NotificationManager";
import { AIChatbot } from "@/components/dashboard/AIChatbot";
import { DashboardBackground } from "@/components/dashboard/DashboardBackground";
import { WebSocketProvider } from "@/components/WebSocketProvider";
import { GuestMergePrompt } from "@/components/GuestMergePrompt";
import { GamificationBadge } from "@/components/dashboard/GamificationBadge";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { sidebarOpen, toggleSidebar } = useUIStore();

  return (
    <div className="flex min-h-screen bg-transparent relative">
      <WebSocketProvider>
        <DashboardBackground />
      <GuestMergePrompt />
      <NotificationManager />
      <AIChatbot />
      <Sidebar />
      <CommandPalette />
      <OnboardingTour />
      <PWABanner />
      </WebSocketProvider>

      <div className="flex flex-1 flex-col overflow-hidden z-10 relative">
        <header data-tour-id="dashboard-header" className="flex h-14 items-center gap-4 border-b border-white/5 bg-background/50 backdrop-blur-md px-4 lg:h-[60px] lg:px-6">
          <Button variant="ghost" size="icon" className="md:hidden" onClick={toggleSidebar}>
            <Menu className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-sm font-semibold">Dashboard</h1>
          </div>
          <div className="flex items-center gap-2">
            <GamificationBadge />
            <div className="h-8 w-8 rounded-full bg-primary/10 border flex items-center justify-center overflow-hidden ml-2">
              <span className="text-xs font-bold">JD</span>
            </div>
          </div>
        </header>

        <TimeBar />

        <main className="flex-1 overflow-y-auto p-6 relative">
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{
              duration: 0.4,
              ease: [0.22, 1, 0.36, 1], // Custom cubic-bezier for "premium" feel
              delay: 0.1
            }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
