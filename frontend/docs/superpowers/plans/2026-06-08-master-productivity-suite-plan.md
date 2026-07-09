# Master Productivity Suite Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform the dashboard into a high-fidelity "Neural Productivity Suite" featuring a Bento-Grid UI, 3D spatial interactions, and AI-driven workflow optimization.

**Architecture:** A unified grid system where tiles host spatial 3D elements, AI-driven scheduling, and productivity tracking, with state synchronized via Zustand.

**Tech Stack:** Next.js (App Router), TypeScript, Tailwind CSS, Framer Motion, React Three Fiber (R3F), Zustand, date-fns.

---

## Phase 1: Bento-Grid UI Foundation
### Task 1: Setup Bento Grid Layout (`app/dashboard/page.tsx`)
- Modify: `frontend/app/dashboard/page.tsx`
- [ ] Implement `grid-cols-4 grid-rows-2 gap-6` in `dashboard/page.tsx`.
- [ ] Commit.

### Task 2: Build `Tile` Component
- Create: `frontend/components/dashboard/Tile.tsx`
- [ ] Create reusable glassmorphism tile with Framer Motion hover states.
- [ ] Commit.

### Task 3: Build & Integrate Tiles
- Create: `frontend/components/dashboard/{ActiveTaskTile.tsx, StatsTile.tsx, NeuralIntelligenceTile.tsx, TimelineTile.tsx}`
- [ ] Implement each tile based on the spec.
- [ ] Import into `app/dashboard/page.tsx` and map to grid areas.
- [ ] Commit.

---

## Phase 2: 3D Immersive Interaction Layer
### Task 4: Setup R3F Environment
- Modify: `frontend/app/layout.tsx` (Add R3F provider/Canvas context if needed).
- [ ] Setup `react-three-fiber` environment.
- [ ] Commit.

### Task 5: Build `SpatialTaskGalaxy`
- Create: `frontend/components/three/SpatialTaskGalaxy.tsx`
- [ ] Implement R3F points cloud visualization of tasks.
- [ ] Commit.

### Task 6: Implement Task Physics
- Modify: `frontend/components/three/SpatialTaskGalaxy.tsx`
- [ ] Integrate `@react-three/cannon` for task card collision and physics.
- [ ] Commit.

---

## Phase 3: Neural Intelligence Engine
### Task 7: Build `AIProcessor` Utility
- Create: `frontend/lib/aiProcessor.ts`
- [ ] Implement basic task scheduling logic.
- [ ] Commit.

### Task 8: Integrate AI Scheduler
- Modify: `frontend/components/dashboard/NeuralIntelligenceTile.tsx`
- [ ] Implement AI-driven task suggestions using `aiProcessor.ts`.
- [ ] Commit.

### Task 9: Focus Flow Mode
- Create: `frontend/components/dashboard/FocusMode.tsx`
- [ ] Create distraction-free UI overlay.
- [ ] Commit.
