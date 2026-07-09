# Design Specification: Premium TODO - Bento-Grid Dashboard (Phase 1)

## Overview
Reimagining the dashboard into an immersive, cinematic Bento-Grid layout to enhance productivity flow.

## Layout Architecture
A unified grid system optimized for depth and focus:
- **Central (Main Tile):** Active Task Focus (Task details, interaction, and timers).
- **Top Left:** Performance Metrics (Productivity stats, completion rate).
- **Top Right:** Neural Intelligence (AI insights and quick proactive suggestions).
- **Bottom:** Timeline Core (Visual scheduler and upcoming milestones).

## Visual Style (Phase 1)
- **Theme:** Dark & Mysterious (Deep blacks, neon accents, cinematic depth).
- **Typography:** Metallic chrome effect for headers (`text-chrome`).
- **Components:** Glassmorphism (`bg-white/5`, `backdrop-blur`) for all tiles.
- **Micro-interactions:** Framer Motion for premium hover/expand states.

## Implementation Steps
1. Create new grid layout for `app/dashboard/page.tsx`.
2. Develop individual Bento tiles as reusable components.
3. Integrate Zustand store for live tile data.
4. Apply consistent glassmorphism and glow effects.
