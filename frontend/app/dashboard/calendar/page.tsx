"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, isSameDay, addMonths, subMonths } from "date-fns";
import { cn } from "@/lib/utils";
import { useTaskStore } from "@/stores/taskStore";
import { ErrorBoundary } from "@/components/shared/ErrorBoundary";
import { GenericEmptyState } from "@/components/shared/GenericEmptyState";

export default function CalendarPage() {
  const { tasks } = useTaskStore();
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const handlePrevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const handleNextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const handleToday = () => setCurrentMonth(new Date());

  const content = tasks.length === 0 ? (
    <GenericEmptyState
      icon={<CalendarDays className="h-8 w-8 text-primary/50" />}
      title="No tasks on your calendar"
      description="Tasks with dates will appear here on their due dates."
      fullPage
    />
  ) : (
    <>
    <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Calendar</h2>
          <p className="text-muted-foreground uppercase text-[10px] font-bold tracking-[0.3em] mt-2">
            {format(currentMonth, 'MMMM yyyy')}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleToday}
            className="rounded-full text-[10px] font-bold uppercase tracking-widest h-9 px-4 border-white/10"
          >
            Today
          </Button>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={handlePrevMonth}
              className="h-9 w-9 rounded-full"
              aria-label="Previous month"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleNextMonth}
              className="h-9 w-9 rounded-full"
              aria-label="Next month"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      <Card className="rounded-[2rem] border-white/5 bg-white/5 backdrop-blur-xl overflow-hidden shadow-2xl">
        <div className="grid grid-cols-7 border-b border-white/5 bg-white/5">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div key={day} className="py-4 text-center text-[10px] font-black uppercase tracking-widest text-muted-foreground">
              {day}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 auto-rows-[120px]">
          {days.map((day, i) => {
            const dayTasks = tasks.filter(t => t.date && isSameDay(new Date(t.date), day));

            return (
              <div
                key={i}
                className={cn(
                  "p-4 border-r border-b border-white/5 transition-colors hover:bg-white/5",
                  !isSameMonth(day, currentMonth) && "opacity-20",
                  i % 7 === 6 && "border-r-0",
                  isToday(day) && "bg-primary/15 ring-1 ring-primary/40"
                )}
              >
                <div className="flex justify-between items-start mb-2">
                  <span className={cn(
                    "text-sm font-bold",
                    isToday(day) && "text-primary-foreground h-6 w-6 rounded-full bg-primary flex items-center justify-center -m-1 shadow-lg shadow-primary/30"
                  )}>
                    {format(day, 'd')}
                  </span>
                </div>
                <div className="space-y-1">
                  {dayTasks.map(task => (
                    <div key={task.id} className="text-[9px] font-bold uppercase p-1 rounded bg-primary/20 text-primary truncate border border-primary/20">
                      {task.title}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </>
  );

  return <ErrorBoundary>{content}</ErrorBoundary>;
}
