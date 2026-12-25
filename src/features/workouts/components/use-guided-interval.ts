"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useStore } from "zustand";
import { createStore } from "zustand/vanilla";
import { z } from "zod";
import { playCue, unlockAudio, vibrateCue, type CueKind } from "@/features/timers/cues";
import * as interval from "@/features/timers/interval";
import type { RunningWorkoutSegment, SegmentKind } from "@/types/workout";

const phaseCue: Record<SegmentKind, CueKind> = {
  trabalho: "work",
  recuperacao: "rest",
  aquecimento: "warmup",
  desaquecimento: "cooldown",
};

const storedRun = z.object({
  signature: z.string(),
  run: z.object({
    status: z.enum(["running", "paused", "finished"]),
    index: z.number().int().nonnegative(),
    segmentEndsAt: z.number().nullable(),
    pausedRemainingMs: z.number().nonnegative().nullable(),
    startedAt: z.number(),
    pausedTotalMs: z.number().nonnegative(),
    pausedAt: z.number().nullable(),
    finishedAt: z.number().nullable(),
  }),
});

type Snapshot = { ready: boolean; run: interval.IntervalRun | null; now: number };

function readRun(key: string, signature: string, count: number): interval.IntervalRun | null {
  try {
    const entry = storedRun.safeParse(JSON.parse(window.localStorage.getItem(key) ?? "null"));
    if (entry.success && entry.data.signature === signature) {
      const { run } = entry.data;
      if (run.status === "finished" ? run.index === count && run.finishedAt != null : run.index < count && run.finishedAt == null) {
        return run;
      }
    }
  } catch {
    // O treino continua se o navegador bloquear o armazenamento.
  }
  return null;
}

function writeRun(key: string, signature: string, run: interval.IntervalRun | null) {
  try {
    if (run) {
      window.localStorage.setItem(key, JSON.stringify({ signature, run }));
    } else {
      window.localStorage.removeItem(key);
    }
  } catch {
    // O treino continua se o navegador bloquear o armazenamento.
  }
}

function useWakeLock(running: boolean) {
  useEffect(() => {
    if (!running || !navigator.wakeLock) return;
    let active = true;
    let requesting = false;
    let lock: WakeLockSentinel | undefined;

    async function request() {
      if (!active || requesting || (lock && !lock.released) || document.visibilityState !== "visible") return;
      requesting = true;
      try {
        const next = await navigator.wakeLock.request("screen");
        if (!active || document.visibilityState !== "visible") {
          await next.release();
        } else {
          lock = next;
        }
      } catch {
        // O navegador pode negar a solicitação.
      } finally {
        requesting = false;
      }
    }

    void request();
    document.addEventListener("visibilitychange", request);
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", request);
      if (lock && !lock.released) void lock.release().catch(() => undefined);
    };
  }, [running]);
}

export function useGuidedInterval(workoutId: string, segments: RunningWorkoutSegment[]) {
  const key = `forge:interval-run:${workoutId}`;
  const signature = JSON.stringify(segments.map((s) => [s.id, s.kind, s.duration_seconds, s.distance_km]));
  const engineSegments = useMemo(() => segments.map((s) => ({ durationSeconds: s.duration_seconds })), [segments]);
  const [store] = useState(() => createStore<Snapshot>(() => ({ ready: false, run: null, now: 0 })));
  const snapshot = useStore(store);
  const [sound, setSound] = useState(true);
  const [vibration, setVibration] = useState(true);
  const hydratedKey = useRef<string | null>(null);
  const needsAudioGesture = useRef(false);
  const countdown = useRef<{ index: number; second: number } | null>(null);

  useWakeLock(snapshot.run?.status === "running");

  const cue = useCallback((kind: CueKind) => {
    if (sound) playCue(kind);
    if (vibration) vibrateCue(kind);
  }, [sound, vibration]);

  const commit = useCallback((run: interval.IntervalRun | null, now: number) => {
    if (run !== store.getState().run) writeRun(key, signature, run);
    store.setState({ ready: true, run, now });
  }, [store, key, signature]);

  useEffect(() => {
    const entryKey = `${key}:${signature}`;
    if (hydratedKey.current === entryKey) return;
    hydratedKey.current = entryKey;
    const now = Date.now();
    const saved = readRun(key, signature, engineSegments.length);
    if (saved) {
      const run = interval.reconcile(saved, engineSegments, now);
      needsAudioGesture.current = run.status === "running";
      if (run !== saved) writeRun(key, signature, run);
      store.setState({ ready: true, run, now });
    } else {
      needsAudioGesture.current = false;
      store.setState({ ready: true, run: null, now });
    }
  }, [key, signature, engineSegments, store]);

  useEffect(() => {
    if (!sound || snapshot.run?.status !== "running" || !needsAudioGesture.current) return;

    function cleanup() {
      window.removeEventListener("pointerdown", unlock, true);
      window.removeEventListener("keydown", unlock, true);
    }

    function unlock() {
      needsAudioGesture.current = false;
      cleanup();
      void unlockAudio();
    }

    window.addEventListener("pointerdown", unlock, true);
    window.addEventListener("keydown", unlock, true);
    return cleanup;
  }, [sound, snapshot.run?.status]);

  const update = useCallback((before: interval.IntervalRun, run: interval.IntervalRun, now: number) => {
    commit(run, now);
    if (before.status !== "finished" && run.status === "finished") {
      cue("finish");
    } else if (before.index !== run.index && segments[run.index]) {
      cue(phaseCue[segments[run.index].kind]);
    }
  }, [commit, cue, segments]);

  useEffect(() => {
    if (snapshot.run?.status !== "running") return;
    function tick() {
      const before = store.getState().run;
      if (before?.status !== "running") return;
      const now = Date.now();
      const run = interval.reconcile(before, engineSegments, now);
      update(before, run, now);
      if (run.status !== "running" || before.index !== run.index) return;
      const second = Math.ceil(interval.remainingMs(run, now) / 1000);
      const last = countdown.current;
      if (second > 0 && second <= 3 && (last?.index !== run.index || last.second !== second)) {
        countdown.current = { index: run.index, second };
        cue("countdown");
      }
    }

    const id = window.setInterval(tick, 200);
    document.addEventListener("visibilitychange", tick);
    window.addEventListener("focus", tick);
    window.addEventListener("pageshow", tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
      window.removeEventListener("focus", tick);
      window.removeEventListener("pageshow", tick);
    };
  }, [snapshot.run?.status, store, engineSegments, update, cue]);

  function start() {
    if (store.getState().run || !segments.length) return;
    const now = Date.now();
    const run = interval.startRun(engineSegments, now);
    const kind = phaseCue[segments[0].kind];
    if (sound) {
      void unlockAudio().then(() => {
        const current = store.getState().run;
        if (current?.status === "running" && current.startedAt === now && current.index === 0) playCue(kind);
      });
    }
    if (vibration) vibrateCue(kind);
    commit(run, now);
  }

  function changeRun(transform: (run: interval.IntervalRun, now: number) => interval.IntervalRun) {
    const before = store.getState().run;
    if (!before || before.status === "finished") return;
    const now = Date.now();
    const current = interval.reconcile(before, engineSegments, now);
    if (current !== before) {
      update(before, current, now);
      if (current.status === "finished") return;
    }
    update(current, transform(current, now), now);
  }

  return {
    ...snapshot,
    startedAt: snapshot.run?.startedAt,
    engineSegments,
    sound,
    vibration,
    start,
    toggleSound() {
      if (!sound) void unlockAudio();
      setSound(!sound);
    },
    toggleVibration: () => setVibration(!vibration),
    togglePause: () => {
      if (sound) void unlockAudio();
      changeRun((run, now) => run.status === "paused" ? interval.resume(run, now) : interval.pause(run, now));
    },
    next: () => {
      if (sound) void unlockAudio();
      changeRun((run, now) => interval.advanceManual(run, engineSegments, now));
    },
    finish: () => {
      if (sound) void unlockAudio();
      changeRun((run, now) => interval.finishRun(run, engineSegments, now));
    },
    clearSavedRun: () => writeRun(key, signature, null),
    restoreSavedRun: () => writeRun(key, signature, store.getState().run),
    reset() {
      countdown.current = null;
      commit(null, Date.now());
    },
  };
}
