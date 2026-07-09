"use client";

import { motion } from "framer-motion";
import { LayoutGrid, List, Calendar, GanttChartSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface ViewSwitcherProps {
  currentView: "list" | "board" | "calendar" | "timeline";
  onViewChange: (view: "list" | "board" | "calendar" | "timeline") => void;
}

export function ViewSwitcher({ currentView, onViewChange }: ViewSwitcherProps) {
  const views = [
    { id: "board", label: "Board", icon: LayoutGrid },
    { id: "list", label: "List", icon: List },
    { id: "calendar", label: "Calendar", icon: Calendar },
    { id: "timeline", label: "Timeline", icon: GanttChartSquare },
  ] as const;

  return (
    <div className="inline-flex items-center p-1 bg-muted/50 rounded-full border">
      {views.map((view) => (
        <Button
          key={view.id}
          variant="ghost"
          size="sm"
          onClick={() => onViewChange(view.id)}
          className={cn(
            "relative rounded-full px-4 h-8 text-xs font-medium transition-colors",
            currentView === view.id ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"
          )}
        >
          {currentView === view.id && (
            <motion.div
              layoutId="activeView"
              className="absolute inset-0 bg-primary rounded-full"
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            />
          )}
          <span className="relative z-10 flex items-center gap-2">
            <view.icon className="h-3 w-3" />
            {view.label}
          </span>
        </Button>
      ))}
    </div>
  );
}
