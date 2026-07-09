"use client";

import { motion } from "framer-motion";
import { Plus, Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState3D } from "@/components/three/EmptyState3D";

export function EmptyDashboardState({ onAddTask }: { onAddTask: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center h-[500px] border-2 border-dashed rounded-3xl bg-muted/10 border-muted/30 relative overflow-hidden"
    >
      <div className="absolute inset-0 opacity-30 pointer-events-none">
        <EmptyState3D />
      </div>
      <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center mb-6">
        <Inbox className="h-10 w-10 text-primary/50" />
      </div>
      <h3 className="text-xl font-bold">Your workspace is empty</h3>
      <p className="text-muted-foreground mt-2 mb-8 max-w-sm text-center">
        Start by creating your first task. Everything you create will appear here.
      </p>
      <Button onClick={onAddTask} className="rounded-full shadow-lg">
        <Plus className="mr-2 h-4 w-4" /> Create First Task
      </Button>
    </motion.div>
  );
}
