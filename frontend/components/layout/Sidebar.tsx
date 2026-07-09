"use client";

import { motion, AnimatePresence } from "framer-motion";
import { 
  LayoutDashboard, 
  CheckSquare, 
  Settings, 
  Calendar,
  GanttChartSquare,
  ChevronLeft,
  Search,
  Plus,
  Sparkles,
  Bot
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/stores/uiStore";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const sidebarItems = [
  { icon: LayoutDashboard, label: "Analytics", href: "/dashboard/analytics" },
  { icon: CheckSquare, label: "My Tasks", href: "/dashboard/tasks" },
  { icon: Bot, label: "Neural Assistant", href: "/dashboard/ai-history" },
  { icon: Calendar, label: "Calendar", href: "/dashboard/calendar" },
  { icon: GanttChartSquare, label: "Timeline", href: "/dashboard/timeline" },
  { icon: Settings, label: "Settings", href: "/dashboard/settings" },
];

export function Sidebar() {
  const { sidebarOpen, toggleSidebar, setCommandPaletteOpen, setNewTaskModalOpen } = useUIStore();

  return (
    <motion.aside
      initial={false}
      animate={{ 
        width: sidebarOpen ? 260 : 80,
        x: 0 
      }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="relative hidden md:flex flex-col border-r bg-muted/20"
    >
      {/* Premium Logo Section */}
      <div className="flex h-20 items-center px-6 border-b border-white/5">
        <Link href="/" className="flex items-center gap-3 overflow-hidden">
          <div className="h-10 w-10 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center shrink-0 shadow-lg shadow-primary/20">
            <Sparkles className="text-white h-6 w-6" />
          </div>
          <AnimatePresence>
            {sidebarOpen && (
              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="font-black italic tracking-tighter uppercase text-xl bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent"
              >
                TaskForge
              </motion.span>
            )}
          </AnimatePresence>
        </Link>
      </div>

      {/* Search & Actions */}
      <div className="p-4 space-y-4">
        <Button 
          variant="outline" 
          className={cn(
            "w-full justify-start text-muted-foreground font-normal overflow-hidden rounded-xl border-white/5 bg-white/5 hover:bg-white/10",
            !sidebarOpen && "px-2 justify-center"
          )}
          onClick={() => setCommandPaletteOpen(true)}
        >
          <Search className="h-4 w-4 shrink-0" />
          {sidebarOpen && <span className="ml-2 text-xs uppercase font-bold tracking-widest">Search...</span>}
          {sidebarOpen && <kbd className="ml-auto pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100">
            <span className="text-xs">⌘</span>K
          </kbd>}
        </Button>
        
        <Button
          data-tour-id="new-task-btn"
          className={cn(
            "w-full overflow-hidden transition-all duration-300 rounded-xl bg-gradient-to-r from-primary to-accent shadow-lg shadow-primary/20 h-11",
            "hover:scale-[1.03] hover:shadow-xl hover:shadow-primary/40 hover:brightness-110 active:scale-95",
            !sidebarOpen && "px-0 h-10 w-10 mx-auto rounded-full"
          )}
          onClick={() => setNewTaskModalOpen(true)}
        >
          <Plus className="h-5 w-5 shrink-0" />
          {sidebarOpen && <span className="ml-2 font-bold uppercase text-[10px] tracking-[0.2em]">New Task</span>}
        </Button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 space-y-2 mt-4">
        {sidebarItems.map((item) => (
          <Link key={item.label} href={item.href} data-tour-id={item.label === "Settings" ? "settings-link" : undefined}>
            <div className={cn(
              "group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold uppercase tracking-widest transition-all hover:bg-white/5 cursor-pointer",
              !sidebarOpen && "justify-center"
            )}>
              <item.icon className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-primary transition-colors" />
              <AnimatePresence>
                {sidebarOpen && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="whitespace-nowrap text-[10px]"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
          </Link>
        ))}
      </nav>

      {/* Collapse Toggle */}
      <button
        onClick={toggleSidebar}
        className="absolute -right-3 top-24 flex h-6 w-6 items-center justify-center rounded-full border border-white/10 bg-background shadow-xl hover:bg-accent transition-transform z-50"
        style={{ transform: sidebarOpen ? "rotate(0deg)" : "rotate(180deg)" }}
      >
        <ChevronLeft className="h-3 w-3" />
      </button>
    </motion.aside>
  );
}
