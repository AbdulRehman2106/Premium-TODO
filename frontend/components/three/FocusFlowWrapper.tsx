'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import FocusFlow3D from './FocusFlow3D';
import { useThreeTheme } from '@/lib/threeTheme';

interface FocusModeProps {
  onClose?: () => void;
}

export function FocusMode({ onClose }: FocusModeProps) {
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [preset, setPreset] = useState(25 * 60);
  const theme = useThreeTheme();

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsActive(false);
            setIsComplete(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  const toggleTimer = useCallback(() => {
    if (timeLeft === 0) {
      setTimeLeft(preset);
      setIsComplete(false);
    }
    setIsActive((prev) => !prev);
  }, [timeLeft, preset]);

  const resetTimer = useCallback(() => {
    setIsActive(false);
    setIsComplete(false);
    setTimeLeft(preset);
  }, [preset]);

  const setPresetTime = useCallback((minutes: number) => {
    const seconds = minutes * 60;
    setPreset(seconds);
    setIsActive(false);
    setIsComplete(false);
    setTimeLeft(seconds);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = ((preset - timeLeft) / preset) * 100;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.5 }}
      >
        <FocusFlow3D
          isActive={isActive}
          isComplete={isComplete}
          secondsLeft={timeLeft}
          accentColor={isComplete ? '#00FF41' : theme.accent}
        />

        <div className="relative z-10 flex flex-col items-center justify-center h-full pointer-events-auto">
          <div className="flex flex-col items-center justify-center p-6 space-y-6 bg-background/20 backdrop-blur-xl rounded-2xl border border-white/10">
            {/* Timer Display */}
            <div className="relative h-48 w-48 flex items-center justify-center">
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
                  stroke={isComplete ? '#00FF41' : theme.accent}
                  strokeWidth="8"
                  strokeDasharray="552.92"
                  animate={{ strokeDashoffset: 552.92 * (1 - progress / 100) }}
                  transition={{ duration: 1, ease: 'linear' }}
                  strokeLinecap="round"
                />
              </svg>

              <motion.div
                className="text-5xl font-mono font-bold tracking-tighter"
                animate={{
                  scale: isComplete ? [1, 1.05, 1] : 1,
                  color: isComplete ? '#00FF41' : undefined,
                }}
                transition={{ duration: 0.5, repeat: isComplete ? Infinity : 0, repeatDelay: 0.5 }}
              >
                {formatTime(timeLeft)}
              </motion.div>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-4">
              <Button
                size="lg"
                className="rounded-full px-8 h-12 shadow-lg"
                onClick={toggleTimer}
              >
                {isActive ? (
                  <Pause className="mr-2 h-4 w-4" />
                ) : (
                  <Play className="mr-2 h-4 w-4" />
                )}
                {isActive ? 'Pause' : timeLeft === 0 ? 'Restart' : 'Start Focus'}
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

            {/* Presets */}
            <div className="flex gap-2">
              {[25, 15, 5].map((mins) => (
                <Button
                  key={mins}
                  variant={preset === mins * 60 ? 'default' : 'ghost'}
                  size="sm"
                  className="text-[10px] font-bold uppercase tracking-wider h-7 px-3 rounded-full"
                  onClick={() => setPresetTime(mins)}
                >
                  {mins}:00
                </Button>
              ))}
            </div>
          </div>

          {/* Exit Button */}
          {onClose && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-6 right-6 rounded-full"
              onClick={onClose}
            >
              <X className="h-5 w-5" />
            </Button>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
