import { create } from "zustand";

export interface Toast {
  id: number;
  message: string;
  action?: { label: string; run: () => void };
  tone?: "default" | "success" | "error";
}

interface ToastState {
  toasts: Toast[];
  show: (t: Omit<Toast, "id">, ms?: number) => void;
  dismiss: (id: number) => void;
}

let nextId = 1;

export const useToast = create<ToastState>((set, get) => ({
  toasts: [],
  show: (t, ms = 5000) => {
    const id = nextId++;
    // Keep at most 3 on screen; newest at the bottom.
    set((s) => ({ toasts: [...s.toasts.slice(-2), { ...t, id }] }));
    window.setTimeout(() => get().dismiss(id), ms);
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

export const toast = (message: string, opts: Omit<Toast, "id" | "message"> = {}, ms?: number) =>
  useToast.getState().show({ message, ...opts }, ms);
