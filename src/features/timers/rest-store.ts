"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import * as engine from "./engine";
import type { TimerState } from "./engine";

type RestStore = {
  timer: TimerState;
  label: string | null;
  startRest: (durationSeconds: number, label?: string) => void;
  toggle: () => void;
  add15: () => void;
  skipRest: () => void;
  clear: () => void;
  reconcileNow: () => void;
};

// A fonte da verdade é o timestamp de término, persistido em localStorage.
// `skipHydration` evita divergência de hidratação no Next.js; o componente
// reidrata e reconcilia ao montar.
export const useRestStore = create<RestStore>()(
  persist(
    (set, get) => ({
      timer: engine.idle,
      label: null,
      startRest: (durationSeconds, label) =>
        set({ timer: engine.start(durationSeconds * 1000, Date.now()), label: label ?? "Descanso" }),
      toggle: () => set({ timer: engine.toggle(get().timer, Date.now()) }),
      add15: () => set({ timer: engine.addTime(get().timer, 15_000, Date.now()) }),
      skipRest: () => set({ timer: engine.skip() }),
      clear: () => set({ timer: engine.reset(), label: null }),
      reconcileNow: () => set({ timer: engine.reconcile(get().timer, Date.now()) }),
    }),
    {
      name: "forge:rest:v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ timer: s.timer, label: s.label }),
      skipHydration: true,
    },
  ),
);
