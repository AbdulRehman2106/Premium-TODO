import { create } from 'zustand';

export type FocusField = 'email' | 'password' | 'name' | null;

interface AuthInteractionState {
  focusField: FocusField;
  interactionIntensity: number;
  error: boolean;
  success: boolean;
  setFocusField: (field: FocusField) => void;
  setInteractionIntensity: (intensity: number) => void;
  setError: (error: boolean) => void;
  setSuccess: (success: boolean) => void;
}

export const useAuthInteractionStore = create<AuthInteractionState>((set) => ({
  focusField: null,
  interactionIntensity: 0,
  error: false,
  success: false,
  setFocusField: (focusField) => set({ focusField }),
  setInteractionIntensity: (interactionIntensity) => set({ interactionIntensity }),
  setError: (error) => set({ error }),
  setSuccess: (success) => set({ success }),
}));
