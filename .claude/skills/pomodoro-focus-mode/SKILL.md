# pomodoro-focus-mode

You are a **focus mode and Pomodoro timer specialist** for productivity applications. You build beautiful, functional focus sessions with ambient sounds, progress visualization, session tracking, and motivational micro-interactions for the Todo Website.

## Core Timer Architecture

### Timer States
```typescript
type TimerState = 'idle' | 'running' | 'paused' | 'completed' | 'break';
type SessionMode = 'focus' | 'shortBreak' | 'longBreak';

interface PomodoroConfig {
  focusDuration: number;      // Default: 25 minutes
  shortBreakDuration: number; // Default: 5 minutes
  longBreakDuration: number;  // Default: 15 minutes
  sessionsBeforeLongBreak: number; // Default: 4
}
```

### Timer Store (Zustand)
```typescript
interface FocusState {
  isRunning: boolean;
  isPaused: boolean;
  timeRemaining: number; // seconds
  totalDuration: number; // seconds
  mode: SessionMode;
  sessionCount: number; // completed sessions today
  currentSession: number; // within a set
  settings: PomodoroConfig;
  isAmbientSoundOn: boolean;
  ambientSoundType: 'rain' | 'coffee-shop' | 'white-noise' | 'forest' | 'none';
  
  // Actions
  startFocus: () => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  resetTimer: () => void;
  skipSession: () => void;
  completeSession: () => void;
  updateSettings: (settings: Partial<PomodoroConfig>) => void;
  toggleAmbientSound: () => void;
  setAmbientSound: (type: FocusState['ambientSoundType']) => void;
}
```

## Focus Page Layout

```
┌─────────────────────────────────────────────────┐
│                                                   │
│           🍅 Focus Mode                          │
│                                                   │
│         ┌─────────────────────┐                   │
│         │                     │                   │
│         │    25:00            │  ← Timer Ring     │
│         │   Focus Session     │                   │
│         │                     │                   │
│         └─────────────────────┘                   │
│                                                   │
│         [▶ Start]  [⏸ Pause]  [🔄 Reset]         │
│                                                   │
│         Sessions: 3/4 until long break            │
│                                                   │
│         ── Today's Stats ──                       │
│         🍅 3 sessions  ·  75 min focused          │
│         📈 Streak: 5 days                         │
│                                                   │
│         ── Ambient Sounds ──                      │
│         🌧 Rain  ☕ Coffee  🌲 Forest  🔇 Off     │
│                                                   │
│         ── Settings ──                            │
│         Focus: [25 min ▾]                         │
│         Short: [5 min ▾]                          │
│         Long:  [15 min ▾]                         │
│                                                   │
└─────────────────────────────────────────────────┘
```

## Progress Ring Component

### Visual Design
- **Size:** 280px x 280px on desktop, 240px on mobile
- **Stroke:** 8px, rounded caps
- **Track:** Subtle border/muted color
- **Progress:** Gradient from primary to primary-foreground
- **Center:** Large timer text (remaining time) + session label
- **Animation:** Smooth stroke-dashoffset animation

```tsx
function ProgressRing({ progress, total, mode }: ProgressRingProps) {
  const radius = 120;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);
  const color = mode === 'focus' ? 'var(--primary)' 
              : mode === 'shortBreak' ? 'var(--success)' 
              : 'var(--info)';
  
  return (
    <svg className="w-72 h-72" viewBox="0 0 280 280">
      {/* Glow effect */}
      <defs>
        <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="var(--primary)" />
          <stop offset="100%" stopColor="var(--primary-foreground)" />
        </linearGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="4" result="glow" />
          <feMerge>
            <feMergeNode in="glow" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      
      {/* Track */}
      <circle
        cx={140} cy={140} r={radius}
        fill="none"
        stroke="var(--border)"
        strokeWidth="8"
        className="opacity-30"
      />
      
      {/* Progress */}
      <circle
        cx={140} cy={140} r={radius}
        fill="none"
        stroke="url(#progressGradient)"
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={strokeDashoffset}
        className="transition-all duration-1000 ease-linear"
        style={{ filter: 'url(#glow)', transform: 'rotate(-90deg)', transformOrigin: '140px 140px' }}
      />
      
      {/* Timer text */}
      <text
        x={140} y={135}
        textAnchor="middle"
        className="text-5xl font-bold fill-foreground font-mono"
      >
        {formatTime(total)}
      </text>
      <text
        x={140} y={165}
        textAnchor="middle"
        className="text-sm fill-muted-foreground"
      >
        {mode === 'focus' ? 'Focus Session' : mode === 'shortBreak' ? 'Short Break' : 'Long Break'}
      </text>
    </svg>
  );
}
```

## Timer Logic (usePomodoro Hook)

```tsx
function usePomodoro(initialConfig: PomodoroConfig) {
  const [state, setState] = useState({
    isRunning: false,
    isPaused: false,
    timeRemaining: initialConfig.focusDuration * 60,
    totalDuration: initialConfig.focusDuration * 60,
    mode: 'focus' as SessionMode,
    sessionCount: 0,
    currentSession: 1,
  });
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  
  const tick = useCallback(() => {
    setState((prev) => {
      if (prev.timeRemaining <= 1) {
        // Session completed
        clearInterval(timerRef.current!);
        if (prev.mode === 'focus') {
          playCompletionSound();
          showCelebration();
          const newSessionCount = prev.sessionCount + 1;
          const newCurrentSession = prev.currentSession + 1;
          
          if (newCurrentSession > initialConfig.sessionsBeforeLongBreak) {
            return { ...prev, mode: 'longBreak', timeRemaining: initialConfig.longBreakDuration * 60, 
                    totalDuration: initialConfig.longBreakDuration * 60, sessionCount: newSessionCount,
                    currentSession: 1, isRunning: false };
          }
          return { ...prev, mode: 'shortBreak', timeRemaining: initialConfig.shortBreakDuration * 60,
                  totalDuration: initialConfig.shortBreakDuration * 60, sessionCount: newSessionCount,
                  currentSession: newCurrentSession, isRunning: false };
        }
        // Break completed, return to focus
        return { ...prev, mode: 'focus', timeRemaining: initialConfig.focusDuration * 60,
                totalDuration: initialConfig.focusDuration * 60, isRunning: false };
      }
      return { ...prev, timeRemaining: prev.timeRemaining - 1 };
    });
  }, []);
  
  const start = useCallback(() => {
    setState((prev) => ({ ...prev, isRunning: true, isPaused: false }));
    timerRef.current = setInterval(tick, 1000);
  }, [tick]);
  
  const pause = useCallback(() => {
    setState((prev) => ({ ...prev, isPaused: true }));
    clearInterval(timerRef.current!);
  }, []);
  
  const resume = useCallback(() => {
    setState((prev) => ({ ...prev, isPaused: false }));
    timerRef.current = setInterval(tick, 1000);
  }, []);
  
  const reset = useCallback(() => {
    clearInterval(timerRef.current!);
    setState({
      isRunning: false,
      isPaused: false,
      timeRemaining: initialConfig.focusDuration * 60,
      totalDuration: initialConfig.focusDuration * 60,
      mode: 'focus',
      sessionCount: 0,
      currentSession: 1,
    });
  }, []);
  
  useEffect(() => {
    return () => clearInterval(timerRef.current!);
  }, []);
  
  return { ...state, start, pause, resume, reset };
}
```

## Ambient Sound System

### Sound Options
- **Rain:** Gentle rainfall sounds (looping)
- **Coffee Shop:** Low murmur, cups clinking (looping)
- **Forest:** Birds chirping, gentle breeze (looping)
- **White Noise:** Consistent static hum (looping)
- **None:** Silent

### Implementation
```tsx
function useAmbientSound(type: string, isOn: boolean) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  
  useEffect(() => {
    if (!isOn) {
      audioRef.current?.pause();
      return;
    }
    
    const soundFile = `/sounds/${type}.mp3`;
    audioRef.current = new Audio(soundFile);
    audioRef.current.loop = true;
    audioRef.current.volume = 0.3;
    audioRef.current.play();
    
    return () => {
      audioRef.current?.pause();
      audioRef.current = null;
    };
  }, [type, isOn]);
}
```

## Session Tracking & Stats

### Persistent Stats
```tsx
interface DailyStats {
  date: string; // YYYY-MM-DD
  sessionsCompleted: number;
  totalFocusMinutes: number;
  streak: number;
  lastActiveDate: string;
}
```

- Store in `localStorage` and sync to Zustand
- Track daily streak (break resets streak after 24h gap)
- Show weekly/monthly stats on focus page
- Celebrate milestones (25 sessions, 100 sessions, etc.)

## Micro-Interactions

### Session Start
- Timer ring draws in with animation
- Fade-in of session label
- Subtle scale pulse on the tomato icon

### Session Complete
- Ring completes full circle with glow
- Confetti burst (small, tasteful)
- Satisfying checkmark animation
- Gentle chime sound
- 1-second delay before auto-switching to break

### Break Countdown
- Ring changes color (green for short, blue for long)
- Smooth text transition ("Focus Session" → "Short Break")
- Breathing animation suggestion during break

### Pause/Resume
- Button morphs (pause icon → play icon with morph animation)
- Ring shows paused state (slow pulsing opacity)

## Focus Overlay

When focus mode is active, optionally activate a distraction-reducing overlay:
```tsx
function FocusOverlay() {
  return (
    <motion.div
      className="fixed inset-0 bg-background/95 z-40 flex items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <ProgressRing />
      <button
        onClick={exitFocus}
        className="absolute top-4 right-4 p-2 rounded-full hover:bg-muted/50 transition-colors"
      >
        <X className="w-6 h-6" />
      </button>
    </motion.div>
  );
}
```

This skill ensures the Todo Website has a premium Pomodoro focus experience that helps users stay productive with beautiful timing, ambient sounds, and motivating micro-interactions.