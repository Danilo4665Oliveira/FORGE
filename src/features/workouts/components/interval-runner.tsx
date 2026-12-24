"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, SkipForward } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatDuration, formatMs } from "@/lib/units";
import * as interval from "@/features/timers/interval";
import { SEGMENT_KIND_LABEL, type RunningWorkoutSegment } from "@/types/workout";
import { salvarCorridaIntervalada } from "../actions";

type View = {
  index: number;
  status: interval.IntervalRun["status"];
  remaining: number;
  elapsed: number;
};

function alerta() {
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    navigator.vibrate(150);
  }
}

export function IntervalRunner({
  workoutId,
  segments,
}: {
  workoutId: string;
  segments: RunningWorkoutSegment[];
}) {
  const engineSegments = segments.map((s) => ({ durationSeconds: s.duration_seconds }));
  const plannedDistance = segments.reduce((acc, s) => acc + (s.distance_km ?? 0), 0);

  const runRef = useRef<interval.IntervalRun | null>(null);
  const [view, setView] = useState<View | null>(null);
  const [distancia, setDistancia] = useState(plannedDistance > 0 ? String(plannedDistance) : "");
  const [salvando, setSalvando] = useState(false);
  const ultimoIndice = useRef(0);

  function derive(run: interval.IntervalRun, now: number): View {
    return {
      index: run.index,
      status: run.status,
      remaining: interval.remainingMs(run, now),
      elapsed: interval.elapsedSeconds(run, now),
    };
  }

  // Inicia a execução ao montar.
  useEffect(() => {
    const now = Date.now();
    runRef.current = interval.startRun(engineSegments, now);
    setView(derive(runRef.current, now));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Tique + reconciliação (avança vários segmentos de uma vez ao voltar).
  useEffect(() => {
    const tick = () => {
      if (!runRef.current) return;
      const now = Date.now();
      runRef.current = interval.reconcile(runRef.current, engineSegments, now);
      const v = derive(runRef.current, now);
      // alerta ao trocar de segmento
      if (v.index !== ultimoIndice.current) {
        ultimoIndice.current = v.index;
        alerta();
      }
      setView(v);
    };
    const id = window.setInterval(tick, 250);
    document.addEventListener("visibilitychange", tick);
    window.addEventListener("focus", tick);
    window.addEventListener("pageshow", tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
      window.removeEventListener("focus", tick);
      window.removeEventListener("pageshow", tick);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function aplicar(fn: (run: interval.IntervalRun, now: number) => interval.IntervalRun) {
    if (!runRef.current) return;
    const now = Date.now();
    runRef.current = fn(runRef.current, now);
    setView(derive(runRef.current, now));
  }

  if (!view) return null;

  const finalizado = view.status === "finished";
  const seg = segments[view.index];

  if (finalizado) {
    return (
      <div className="grid gap-4 rounded-lg border bg-card p-4">
        <p className="text-sm font-medium text-primary">Treino concluído!</p>
        <p className="text-sm text-muted-foreground">
          Duração: {formatDuration(view.elapsed)}
        </p>
        <div className="grid gap-2">
          <Label htmlFor="distancia">Distância total (km)</Label>
          <Input
            id="distancia"
            type="number"
            inputMode="decimal"
            step="0.01"
            value={distancia}
            onChange={(e) => setDistancia(e.target.value)}
          />
        </div>
        <Button
          type="button"
          disabled={salvando}
          onClick={() => {
            const dist = Number(distancia);
            if (!(dist > 0)) {
              toast.error("Informe a distância total.");
              return;
            }
            setSalvando(true);
            void salvarCorridaIntervalada(workoutId, dist, view.elapsed).then((res) => {
              if (res && !res.ok) {
                toast.error(res.message);
                setSalvando(false);
              }
            });
          }}
        >
          {salvando ? "Salvando…" : "Salvar como corrida"}
        </Button>
      </div>
    );
  }

  const porTempo = seg?.duration_seconds != null;

  return (
    <div className="grid gap-5">
      <div className="grid gap-2 rounded-lg border bg-card p-5 text-center">
        <p className="text-xs uppercase tracking-widest text-muted-foreground">
          {seg ? SEGMENT_KIND_LABEL[seg.kind] : "—"} · {view.index + 1}/{segments.length}
        </p>
        {porTempo ? (
          <span className="font-mono text-5xl font-bold tabular-nums">
            {formatMs(view.remaining)}
          </span>
        ) : (
          <span className="text-lg font-medium">
            {seg?.distance_km} km · conclua e toque em Próximo
          </span>
        )}
        <p className="text-xs text-muted-foreground">Total: {formatDuration(view.elapsed)}</p>
      </div>

      <div className="flex items-center justify-center gap-2">
        <Button
          type="button"
          variant="ghost"
          onClick={() =>
            aplicar(view.status === "paused" ? interval.resume : interval.pause)
          }
        >
          {view.status === "paused" ? (
            <Play className="size-4" aria-hidden />
          ) : (
            <Pause className="size-4" aria-hidden />
          )}
          {view.status === "paused" ? "Retomar" : "Pausar"}
        </Button>
        <Button
          type="button"
          onClick={() => aplicar((run, now) => interval.advanceManual(run, engineSegments, now))}
        >
          <SkipForward className="size-4" aria-hidden />
          Próximo
        </Button>
      </div>
    </div>
  );
}
