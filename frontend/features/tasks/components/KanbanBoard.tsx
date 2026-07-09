"use client";

import React, { useState, useEffect } from "react";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Plus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useTaskStore, Task } from "@/stores/taskStore";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CelebrationEffect } from "@/components/three/CelebrationEffect";

export function KanbanBoard() {
  const { tasks, editTask } = useTaskStore();
  const [isClient, setIsClient] = useState(false);
  const [celebrationTrigger, setCelebrationTrigger] = useState(0);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) return null;

  const onDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;
    if (!destination || destination.droppableId === source.droppableId) return;

    const newStatus = destination.droppableId as Task["status"];
    const task = tasks.find((t) => t.id === draggableId);
    const wasNotDone = task && task.status !== "done";
    editTask(draggableId, { status: newStatus });
    if (newStatus === "done" && wasNotDone) {
      setCelebrationTrigger((c) => c + 1);
    }
  };

  const columns: { id: Task["status"]; title: string }[] = [
    { id: "todo", title: "Todo" },
    { id: "in-progress", title: "In Progress" },
    { id: "done", title: "Done" },
  ];

  return (
    <>
      <CelebrationEffect trigger={celebrationTrigger} />
      <DragDropContext onDragEnd={onDragEnd}>
      <div className="flex flex-col h-full space-y-4">
        <div className="flex gap-6 h-full overflow-x-auto pb-4 custom-scrollbar">
          {columns.map((column) => {
            const columnTasks = tasks.filter((t) => t.status === column.id);

            return (
              <div key={column.id} className="flex flex-col w-[320px] shrink-0">
                <div className="flex items-center justify-between mb-4 px-2">
                  <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">
                    {column.title}
                  </h3>
                  <Badge variant="secondary">{columnTasks.length}</Badge>
                </div>

                <Droppable droppableId={column.id}>
                  {(provided, snapshot) => (
                    <div
                      {...provided.droppableProps}
                      ref={provided.innerRef}
                      className={cn(
                        "flex-1 min-h-[500px] rounded-2xl transition-colors p-2 space-y-3 bg-muted/30",
                        snapshot.isDraggingOver && "bg-muted/50"
                      )}
                    >
                      <AnimatePresence>
                        {columnTasks.map((task, index) => (
                          <Draggable key={task.id} draggableId={task.id} index={index}>
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                style={{ ...provided.draggableProps.style } as React.CSSProperties}
                                className="group relative"
                              >
                                <motion.div
                                  initial={{ opacity: 0, y: 10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  exit={{ opacity: 0, scale: 0.95 }}
                                  whileHover={{ scale: 1.02 }}
                                  className={cn(
                                    "group bg-card rounded-xl border p-4 shadow-sm hover:shadow-md transition-all",
                                    snapshot.isDragging && "shadow-xl ring-2 ring-primary/20 rotate-1"
                                  )}
                                >
                                  <p className="text-sm font-medium">{task.title}</p>
                                  <div className="mt-2 flex justify-between text-xs text-muted-foreground">
                                    <span>{task.date}</span>
                                    <Badge variant={task.priority === "high" ? "destructive" : "secondary"}>{task.priority}</Badge>
                                  </div>
                                </motion.div>
                              </div>
                            )}
                          </Draggable>
                        ))}
                      </AnimatePresence>
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </div>
            );
          })}
        </div>
      </div>
    </DragDropContext>
    </>
  );
}
