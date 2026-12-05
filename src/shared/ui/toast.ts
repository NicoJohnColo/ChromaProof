import { create } from 'zustand';

export type ToastTone = 'neutral' | 'success' | 'error';

export interface ToastItem {
  id: number;
  message: string;
  tone: ToastTone;
}

interface ToastState {
  toasts: ToastItem[];
  dismiss: (id: number) => void;
}

let nextToastId = 1;

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  dismiss: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}));

/** Shows a short-lived toast. Keeps at most 3 visible. */
export function showToast(message: string, tone: ToastTone = 'neutral', durationMs = 2200): void {
  const id = nextToastId++;
  useToastStore.setState((state) => ({
    toasts: [...state.toasts.slice(-2), { id, message, tone }],
  }));
  window.setTimeout(() => useToastStore.getState().dismiss(id), durationMs);
}
