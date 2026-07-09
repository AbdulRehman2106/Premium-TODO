# Frontend Architecture — Required Improvements

## Current Status
Next.js 16 App Router, 13 routes, Zustand stores, React-Three-Fiber 3D, Framer Motion

## Recommendation Type
Improvement

## Why Needed
WS never connects (no token), zero tests, no loading states, 500KB+ Three.js on login page

## Priority
High

## Required
1. Fix WebSocket token passing (WS currently never connects)
2. Move 3D background from root layout to dashboard only
3. Add Vitest + React Testing Library
4. Add loading skeletons and error states to all data-fetching pages
5. Add bundle analyzer + lazy load heavy components (Three.js, recharts, jspdf)
6. Consolidate duplicate stores (taskStore.ts + lib/store.ts)

## Complexity
Medium

## Estimated ROI
Very High — WS fix alone unlocks real-time features
