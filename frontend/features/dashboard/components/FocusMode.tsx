"use client";

import { useState, useEffect } from "react";
import { Play, Pause, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export function FocusMode() {
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
    }

    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  const toggleTimer = () => setIsActive(!isActive);
  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(25 * 60);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const progress = ((25 * 60 - timeLeft) / (25 * 60)) * 100;

  return (
    <div className="flex flex-col items-center justify-center p-6 space-y-6">
      <div className="relative h-48 w-48 flex items-center justify-center">
        {/* Progress Circle */}
        <svg className="absolute inset-0 h-full w-full -rotate-90">
          <circle
            cx="96"
            cy="96"
            r="88"
            fill="transparent"
            stroke="hsl(var(--muted))"
            strokeWidth="8"
            className="opacity-20"
          />
          <motion.circle
            cx="96"
            cy="96"
            r="88"
            fill="transparent"
            stroke="hsl(var(--primary))"
            strokeWidth="8"
            strokeDasharray="552.92"
            animate={{ strokeDashoffset: 552.92 * (1 - progress / 100) }}
            transition={{ duration: 1, ease: "linear" }}
            strokeLinecap="round"
          />
        </svg>
        
        <div className="text-4xl font-mono font-bold tracking-tighter">
          {formatTime(timeLeft)}
        </div>
      </div>

      <div className="flex items-center gap-4">
        <Button 
          variant="outline" 
          size="icon" 
          className="rounded-full"
          onClick={() => setIsMuted(!isMuted)}
        >
          {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </Button>
        
        <Button 
          size="lg" 
          className="rounded-full px-8 h-12 shadow-lg"
          onClick={toggleTimer}
        >
          {isActive ? <Pause className="mr-2 h-4 w-4" /> : <Play className="mr-2 h-4 w-4" />}
          {isActive ? "Pause" : "Start Focus"}
        </Button>

        <Button 
          variant="outline" 
          size="icon" 
          className="rounded-full"
          onClick={resetTimer}
        >
          <RotateCcw className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex gap-2">
        {["25:00", "15:00", "05:00"].map((time) => (
          <Button 
            key={time} 
            variant="ghost" 
            size="sm" 
            className="text-[10px] font-bold uppercase tracking-wider h-7 px-3 rounded-full hover:bg-primary/10 hover:text-primary transition-colors"
            onClick={() => setTimeLeft(parseInt(time) * 60)}
          >
            {time}
          </Button>
        ))}
      </div>
    </div>
  );
}
