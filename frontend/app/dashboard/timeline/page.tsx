"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GanttChartSquare } from "lucide-react";
import { useTaskStore } from "@/stores/taskStore";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { ErrorBoundary } from "@/components/shared/ErrorBoundary";
import { GenericEmptyState } from "@/components/shared/GenericEmptyState";
import { TimelineSkeleton } from "@/components/shared/DashboardSkeleton";

export default function TimelinePage() {
  const { tasks } = useTaskStore();

  const content = (
    <div className="space-y-8">
      <h2 className="text-3xl font-bold tracking-tight">Timeline</h2>

      {!tasks || tasks.length === 0 ? (
        <GenericEmptyState
          icon={<GanttChartSquare className="h-8 w-8 text-primary/50" />}
          title="No tasks on your timeline"
          description="Create tasks and they will appear here sorted by date."
          fullPage
        />
      ) : (
        <Card className="rounded-[2rem] border-white/5 bg-white/5 backdrop-blur-xl p-8 shadow-2xl">
          <div className="relative space-y-8">
            <div className="absolute left-[3.25rem] top-0 bottom-0 w-px bg-gradient-to-b from-primary/50 via-primary/10 to-transparent" />

            {tasks.map((task, i) => (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="relative flex items-center gap-8 group"
              >
                <div className="w-24 text-right">
                  <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground group-hover:text-primary transition-colors">
                    {task.date || "No Date"}
                  </span>
                </div>

                <div className="h-4 w-4 rounded-full bg-primary border-4 border-background z-10 shadow-lg shadow-primary/50 group-hover:scale-125 transition-transform" />

                <div className="flex-1 glass p-6 rounded-2xl border-white/5 hover:border-primary/20 transition-all">
                  <div className="flex justify-between items-center">
                    <h4 className="font-bold text-lg">{task.title}</h4>
                    <Badge variant={task.priority === "high" || task.priority === "urgent" ? "destructive" : "secondary"}>
                      {task.priority}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">{task.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );

  return <ErrorBoundary>{content}</ErrorBoundary>;
}
