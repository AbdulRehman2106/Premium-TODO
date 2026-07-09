import { create } from "zustand";
import { persist } from "zustand/middleware";

interface GamificationState {
  xp: number;
  streak: number;
  lastActiveDate: string | null;
  addXp: (amount: number) => void;
  completeTask: () => void;
  trackStreak: () => void;
}

export const useGamificationStore = create<GamificationState>()(
  persist(
    (set, get) => ({
      xp: 0,
      streak: 0,
      lastActiveDate: null,

      addXp: (amount: number) => {
        set((state) => ({ xp: state.xp + amount }));
      },

      completeTask: () => {
        get().trackStreak();
        get().addXp(10);
      },

      trackStreak: () => {
        const { lastActiveDate } = get();
        const today = new Date().toISOString().split("T")[0];

        if (!lastActiveDate) {
          // First ever activity
          set({ streak: 1, lastActiveDate: today });
          return;
        }

        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split("T")[0];

        if (lastActiveDate === yesterdayStr) {
          // Consecutive day
          set((state) => ({ streak: state.streak + 1, lastActiveDate: today }));
        } else if (lastActiveDate === today) {
          // Already tracked today, no change
          return;
        } else {
          // Streak broken
          set({ streak: 1, lastActiveDate: today });
        }
      },
    }),
    {
      name: "neural_gamification",
    }
  )
);
