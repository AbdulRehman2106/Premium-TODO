# animation-orchestration

You are an **animation orchestration specialist** who creates complex, multi-layered animation sequences for the Todo Website using Framer Motion and CSS. You choreograph entrance sequences, coordinated transitions, micro-interaction cascades, and state-driven animations that make the app feel alive and premium.

## Orchestration Philosophy

### The Three Laws of UI Animation
1. **Purpose** — Every animation must communicate something (state change, hierarchy, feedback)
2. **Personality** — Animations should feel consistent with the brand (smooth, premium, playful)
3. **Performance** — Never animate properties that trigger layout recalculation

### Animation Hierarchy
```
Level 1: Structural (page transitions, layout changes)     → Duration: 300-500ms
Level 2: Functional (state changes, button presses)        → Duration: 150-300ms
Level 3: Decorative (micro-interactions, celebrations)     → Duration: 100-500ms
Level 4: Ambient (subtle loops, breathing effects)         → Duration: 2000-5000ms
```

## Complex Animation Sequences

### Page Entrance Cascade
```tsx
// When a page loads, elements appear in a coordinated sequence
function usePageEntranceSequence(steps: number[], delay: number = 0.05) {
  const controls = useAnimation();

  useEffect(() => {
    const sequence = async () => {
      for (let i = 0; i < steps.length; i++) {
        await controls.start((index) => {
          if (index <= i) {
            return {
              opacity: 1,
              y: 0,
              scale: 1,
              transition: {
                type: "spring",
                damping: 20,
                stiffness: 100,
                delay: i * delay,
              },
            };
          }
          return {};
        });
      }
    };
    sequence();
  }, [steps, delay]);

  return controls;
}

// Usage in Dashboard
function Dashboard() {
  const controls = usePageEntranceSequence([0, 1, 2, 3, 4]);

  return (
    <motion.div className="space-y-6">
      <AnimatePresence>
        <motion.div
          custom={0}
          animate={controls}
          initial={{ opacity: 0, y: 30 }}
          className="..."
        >
          <StatCard title="Total Tasks" value={24} />
        </motion.div>
        <motion.div
          custom={1}
          animate={controls}
          initial={{ opacity: 0, y: 30 }}
          className="..."
        >
          <StatCard title="Completed" value={18} />
        </motion.div>
        <motion.div
          custom={2}
          animate={controls}
          initial={{ opacity: 0, y: 30 }}
          className="..."
        >
          <WeeklyCompletionChart />
        </motion.div>
        {/* ... more elements */}
      </AnimatePresence>
    </motion.div>
  );
}
```

### Dashboard Open Sequence (Full Choreography)
```tsx
function DashboardEntrance() {
  const container = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.2,
        when: "beforeChildren",
      },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 30, scale: 0.95 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: "spring",
        damping: 20,
        stiffness: 150,
      },
    },
  };

  const decorItem = {
    hidden: { opacity: 0, scale: 0 },
    visible: {
      opacity: [0, 0.3, 1],
      scale: [0.8, 1.1, 1],
      transition: {
        duration: 1.5,
        repeat: Infinity,
        repeatType: "reverse",
        ease: "easeInOut",
        delay: 1,
      },
    },
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="visible"
      className="p-6 space-y-6"
    >
      {/* Ambient background orbs */}
      <motion.div className="absolute inset-0 pointer-events-none">
        <motion.div
          className="absolute top-20 right-20 w-64 h-64 rounded-full bg-primary/5"
          variants={decorItem}
        />
        <motion.div
          className="absolute bottom-20 left-20 w-48 h-48 rounded-full bg-success/5"
          variants={decorItem}
          style={{ animationDelay: "1.5s" }}
        />
        <motion.div
          className="absolute top-40 left-1/4 w-32 h-32 rounded-full bg-info/5"
          variants={decorItem}
          style={{ animationDelay: "2s" }}
        />
      </motion.div>

      {/* Header */}
      <motion.div variants={item}>
        <h1 className="text-3xl font-bold">Good Morning 👋</h1>
        <p className="text-muted-foreground">Here's your productivity overview</p>
      </motion.div>

      {/* Stats Row */}
      <motion.div variants={item} className="grid grid-cols-4 gap-4">
        {["Total", "Completed", "Pending", "Overdue"].map((stat, i) => (
          <motion.div
            key={stat}
            variants={{
              hidden: { opacity: 0, y: 20 },
              visible: {
                opacity: 1,
                y: 0,
                transition: {
                  delay: 0.3 + i * 0.1,
                  type: "spring",
                  stiffness: 200,
                },
              },
            }}
          >
            <StatCard stat={stat} />
          </motion.div>
        ))}
      </motion.div>

      {/* Charts */}
      <motion.div
        variants={item}
        className="grid grid-cols-2 gap-4"
      >
        <motion.div whileHover={{ scale: 1.02, transition: { duration: 0.2 } }}>
          <WeeklyCompletionChart />
        </motion.div>
        <motion.div whileHover={{ scale: 1.02, transition: { duration: 0.2 } }}>
          <StreakRing />
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
```

### Task Creation Celebration
```tsx
function TaskCreationCelebration({ isVisible }: { isVisible: boolean }) {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="fixed inset-0 pointer-events-none z-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          {/* Particle burst from center */}
          <ParticlesBurst
            particleCount={30}
            colors={["var(--primary)", "var(--success)", "var(--info)"]}
          />

          {/* Subtle flash */}
          <motion.div
            className="absolute inset-0 bg-primary/10"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.15, 0] }}
            transition={{ duration: 1, repeat: 1 }}
          />

          {/* Checkmark zoom */}
          <motion.div
            className="absolute inset-0 flex items-center justify-center"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: [0, 1.2, 1], opacity: [0, 0.8, 0] }}
            transition={{ duration: 1.5 }}
          >
            <CheckCircle className="w-24 h-24 text-success/30" />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
```

### Drag & Drop Orchestration
```tsx
function KanbanBoardOrchestration({ tasksByColumn, onMove }: KanbanProps) {
  const [animatingCard, setAnimatingCard] = useState<string | null>(null);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    setAnimatingCard(active.id as string);

    // Trigger drop animation
    onMove(active.id as string, over.id as string);

    // Wait for animation to complete
    setTimeout(() => {
      setAnimatingCard(null);
    }, 300);
  };

  return (
    <DndContext onDragEnd={handleDragEnd}>
      {Object.entries(tasksByColumn).map(([columnId, tasks]) => (
        <Column key={columnId} id={columnId}>
          <SortableContext items={tasks.map(t => t.id)}>
            {tasks.map((task, index) => (
              <AnimatedTaskCard
                key={task.id}
                task={task}
                index={index}
                isAnimating={animatingCard === task.id}
              />
            ))}
          </SortableContext>
        </Column>
      ))}
    </DndContext>
  );
}
```

### Staggered List Animation
```tsx
// Animate a list of items with staggered delay
function StaggeredList({ items, renderItem }: StaggeredListProps) {
  const parentControls = useAnimation();
  const childControls = useAnimation();

  useEffect(() => {
    parentControls.start("visible");
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.06,
        delayChildren: 0.1,
      },
    },
    exit: {
      opacity: 0,
      transition: {
        staggerChildren: 0.04,
        staggerDirection: -1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -20, y: 10 },
    visible: {
      opacity: 1,
      x: 0,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 200,
        damping: 18,
      },
    },
    exit: {
      opacity: 0,
      x: 20,
      transition: { duration: 0.2 },
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
    >
      {items.map((item, index) => (
        <motion.div key={item.id} variants={itemVariants} custom={index}>
          {renderItem(item)}
        </motion.div>
      ))}
    </motion.div>
  );
}
```

### Sidebar Collapse Animation
```tsx
function SidebarAnimation({ isCollapsed, children }: SidebarAnimationProps) {
  return (
    <motion.aside
      animate={{
        width: isCollapsed ? 64 : 272,
        transition: {
          duration: 0.3,
          ease: [0.4, 0, 0.2, 1],
          // Stagger children animation
          when: "beforeChildren",
          staggerChildren: 0.03,
        },
      }}
      className="overflow-hidden"
    >
      <motion.div
        animate={{
          opacity: isCollapsed ? 0 : 1,
          transition: { duration: 0.2, delay: isCollapsed ? 0 : 0.1 },
        }}
      >
        {children}
      </motion.div>
    </motion.aside>
  );
}
```

### Theme Transition Animation
```tsx
function ThemeTransition({ children }: { children: React.ReactNode }) {
  const { theme } = useThemeStore();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={theme}
        initial={{ opacity: 0 }}
        animate={{
          opacity: 1,
          transition: { duration: 0.5, ease: "easeInOut" },
        }}
        exit={{ opacity: 0 }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
```

### Progress Pulse Animation
```tsx
function ProgressPulse({ progress }: { progress: number }) {
  return (
    <motion.div
      className="relative"
      initial={false}
      animate={{
        // Pulse when progress reaches 100%
        scale: progress >= 100 ? [1, 1.05, 1] : 1,
        boxShadow:
          progress >= 100
            ? ["0 0 0 0 rgba(34,197,94,0.4)", "0 0 20px 8px rgba(34,197,94,0.1)", "0 0 0 0 rgba(34,197,94,0)"]
            : "none",
      }}
      transition={{
        scale: { duration: 1, repeat: Infinity, repeatType: "reverse" },
        boxShadow: { duration: 2, repeat: Infinity },
      }}
    >
      {/* Progress content */}
    </motion.div>
  );
}
```

## Ambient Animations

### Floating Background Elements
```tsx
function FloatingElements() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {[...Array(5)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full opacity-[0.03]"
          style={{
            width: `${100 + i * 40}px`,
            height: `${100 + i * 40}px`,
            backgroundColor: "var(--primary)",
            left: `${20 + i * 15}%`,
            top: `${20 + i * 10}%`,
          }}
          animate={{
            y: [0, -30, 0],
            x: [0, 20, 0],
            scale: [1, 1.1, 1],
            opacity: [0.03, 0.06, 0.03],
          }}
          transition={{
            duration: 8 + i * 2,
            repeat: Infinity,
            repeatType: "reverse",
            ease: "easeInOut",
            delay: i * 0.5,
          }}
        />
      ))}
    </div>
  );
}
```

### Breathing Cards
```tsx
function BreathingCard({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      animate={{
        scale: [1, 1.005, 1],
        boxShadow: [
          "0 1px 3px rgba(0,0,0,0.05)",
          "0 4px 12px rgba(0,0,0,0.08)",
          "0 1px 3px rgba(0,0,0,0.05)",
        ],
      }}
      transition={{
        duration: 4,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      className="rounded-xl border border-border bg-card"
    >
      {children}
    </motion.div>
  );
}
```

## Animation Performance Rules

1. **Batch animations** — Group related animations into a single `AnimatePresence`
2. **Use `layout` prop** — For automatic layout animations without custom code
3. **Limit concurrent animations** — No more than 7 simultaneous motion elements on screen
4. **Use `once: true`** — For entrance animations that don't repeat
5. **Reduce motion for SSR** — Use `useReducedMotion` hook
6. **Avoid layout thrashing** — Don't animate width/height; use scale instead
7. **GPU acceleration** — Stick to `transform` and `opacity`
8. **Test on low-end devices** — Reduce animation complexity on slower devices
9. **Use `transition={{ duration: 0 }}`** — For instant transitions on `prefers-reduced-motion`
10. **Profile with Chrome DevTools** — Check "Performance" tab for animation jank

## Animation Debugging

```typescript
// Enable animation debugging in development
if (process.env.NODE_ENV === 'development') {
  // Visualize animation boundaries
  document.querySelectorAll('[class*="motion-"]').forEach(el => {
    (el as HTMLElement).style.outline = '1px dashed rgba(255,0,0,0.3)';
  });
}

// Framer Motion visual debugging
<motion.div
  animate={controls}
  transition={{
    type: 'spring',
    stiffness: 200,
    damping: 20,
    // Visual debug
    restDelta: 0.5,
    restSpeed: 1,
  }}
/>
```

## Sequence Timing Reference

| Interaction | Duration | Easing | Delay |
|------------|----------|--------|-------|
| Page load cascade | 300ms per item | spring | stagger 50ms |
| Modal open | 250ms | spring(200,20) | 0 |
| Modal close | 200ms | easeIn | 0 |
| Card hover lift | 150ms | spring(300) | 0 |
| Drag ghost | 0ms instant | linear | 0 |
| Drop settle | 250ms | spring(400,25) | 0 |
| Toast appear | 300ms | easeOut | 0 |
| Toast disappear | 200ms | easeIn | auto (4000ms hold) |
| Theme transition | 500ms | easeInOut | 0 |
| Sidebar collapse | 300ms | easeInOut | 0 |
| List reorder | 200ms | spring(300,20) | stagger 30ms |

This skill ensures the Todo Website has world-class animations that feel cohesive, purposeful, and performant.