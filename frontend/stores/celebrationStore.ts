import { create } from "zustand";

interface CelebrationState {
  trigger: number;
  celebrate: () => void;
}

export const useCelebrationStore = create<CelebrationState>((set) => ({
  trigger: 0,
  celebrate: () => set((s) => ({ trigger: s.trigger + 1 })),
}));
