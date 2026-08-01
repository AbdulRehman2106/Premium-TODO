"use client";

import { motion, AnimatePresence } from "framer-motion";
import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { CommandPalette } from "@/components/shared/CommandPalette";
import { OnboardingTour } from "@/components/shared/OnboardingTour";
import { PWABanner } from "@/components/shared/PWABanner";
import { useUIStore } from "@/stores/uiStore";
import { useCelebrationStore } from "@/stores/celebrationStore";
import { Menu } from "lucide-react";
import { TimeBar } from "@/components/dashboard/TimeBar";
import { Button } from "@/components/ui/button";
import { NotificationManager } from "@/components/dashboard/NotificationManager";
import { AIChatbot } from "@/components/dashboard/AIChatbot";
import { DashboardBackground } from "@/components/dashboard/DashboardBackground";
import { WebSocketProvider } from "@/components/WebSocketProvider";
import { GuestMergePrompt } from "@/components/GuestMergePrompt";
import { GamificationBadge } from "@/components/dashboard/GamificationBadge";
import { DailyDigest } from "@/components/dashboard/DailyDigest";
import dynamic from "next/dynamic";

// All heavy 3D effects load lazily on the client only — keeps first paint fast.
const ParticleBackground = dynamic(
  () => import("@/components/three/ParticleBackground").then((m) => m.ParticleBackground),
  { ssr: false }
);
const StreakRing3D = dynamic(
  () => import("@/components/three/StreakRing3D").then((m) => m.StreakRing3D),
  { ssr: false }
);
const DashboardScroll3D = dynamic(
  () => import("@/components/three/DashboardScroll3D").then((m) => m.DashboardScroll3D),
  { ssr: false }
);
const XPLevelUp3D = dynamic(
  () => import("@/components/three/XPLevelUp3D").then((m) => m.XPLevelUp3D),
  { ssr: false }
);
const NotificationToast3D = dynamic(
  () => import("@/components/three/NotificationToast3D").then((m) => m.NotificationToast3D),
  { ssr: false }
);
const CelebrationEffect = dynamic(
  () => import("@/components/three/CelebrationEffect").then((m) => m.CelebrationEffect),
  { ssr: false }
);
const CursorTrail3D = dynamic(
  () => import("@/components/three/CursorTrail3D").then((m) => m.CursorTrail3D),
  { ssr: false }
);

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { toggleSidebar } = useUIStore();
  const celebrationTrigger = useCelebrationStore((s) => s.trigger);
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen bg-transparent relative">
      <WebSocketProvider>
        <ParticleBackground />
        <CursorTrail3D />
        <CelebrationEffect trigger={celebrationTrigger} />
        <XPLevelUp3D />
        <DashboardScroll3D />
        <DashboardBackground />
      <GuestMergePrompt />
      <NotificationManager />
      <AIChatbot />
      <StreakRing3D />
      <NotificationToast3D />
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
        <div className="px-6 pt-4">
          <DailyDigest />
        </div>

        <main id="main-content" className="flex-1 overflow-y-auto p-6 relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, rotateY: -10, scale: 0.96, y: 20 }}
              animate={{ opacity: 1, rotateY: 0, scale: 1, y: 0 }}
              exit={{ opacity: 0, rotateY: 10, scale: 0.96, y: -20 }}
              transition={{
                duration: 0.35,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{ transformStyle: "preserve-3d" }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
