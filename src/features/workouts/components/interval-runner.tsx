"use client";

import { useState, useTransition } from "react";
import { Pause, Play, SkipForward, Square, Vibrate, Volume2, VolumeX } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import * as interval from "@/features/timers/interval";
import { formatDuration, formatMs, formatPace } from "@/lib/units";
import { cn } from "@/lib/utils";
import type { RunningWorkoutSegment, SegmentKind } from "@/types/workout";
import { salvarCorridaIntervalada } from "../actions";
import { useGuidedInterval } from "./use-guided-interval";

const phases = {
  trabalho: { label: "Correr", panel: "border-brand/40 bg-brand/10 text-brand", bar: "bg-brand" },
  recuperacao: { label: "Andar / Recuperar", panel: "border-brand-accent/40 bg-brand-accent/10 text-brand-accent", bar: "bg-brand-accent" },
  aquecimento: { label: "Aquecimento", panel: "border-border bg-muted text-foreground", bar: "bg-foreground" },
  desaquecimento: { label: "Desaquecimento", panel: "border-border bg-muted text-foreground", bar: "bg-foreground" },
} satisfies Record<SegmentKind, { label: string; panel: string; bar: string }>;

function ProgressBar({ label, fraction, color }: { label: string; fraction: number; color: string }) {
  const percent = Math.round(Math.min(1, Math.max(0, fraction)) * 100);
  return (
    <div className="grid gap-1">
      <span className="text-xs text-muted-foreground">{label}</span>
      <div role="progressbar" aria-label={label} aria-valuenow={percent} className="h-2 overflow-hidden rounded-full bg-foreground/15">
        <div className={cn("h-full rounded-full", color)} style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

function segmentLength(segment: RunningWorkoutSegment) {
  return segment.duration_seconds == null
    ? `${segment.distance_km?.toLocaleString("pt-BR")} km`
    : formatDuration(segment.duration_seconds);
}

export function IntervalRunner({
  workoutId,
  workoutName = "Treino intervalado",
  targetDistanceKm,
  segments,
}: {
  workoutId: string;
  workoutName?: string;
  targetDistanceKm?: number | null;
  segments: RunningWorkoutSegment[];
}) {
  const timer = useGuidedInterval(workoutId, segments);
  const { ready, run, now, startedAt, engineSegments } = timer;
  const manualSegments = segments.some((s) => s.duration_seconds == null);
  const plannedDistance = targetDistanceKm ?? segments.reduce((sum, s) => sum + (s.distance_km ?? 0), 0);
  const defaultDistance = plannedDistance > 0 ? String(Number(plannedDistance.toFixed(3))) : "";
  const [distance, setDistance] = useState(defaultDistance);
  const [saving, startSaving] = useTransition();
  const total = interval.totalDurationSeconds(engineSegments);

  if (segments.length === 0) return <p className="text-sm text-muted-foreground">Este treino não tem segmentos.</p>;
  if (!ready) return <p className="text-sm text-muted-foreground">Carregando treino…</p>;

  if (run?.status === "finished") {
    const elapsed = interval.elapsedSeconds(run, now);
    const km = Number(distance);
    const validDistance = Number.isFinite(km) && km > 0;
    return (
      <section className="grid gap-4 rounded-xl border bg-card p-5">
        <div>
          <p className="text-sm font-medium text-brand">Treino concluído!</p>
          <h1 className="text-xl font-semibold">{workoutName}</h1>
        </div>
        <dl className="grid grid-cols-2 gap-3 rounded-lg bg-muted p-3">
          <div>
            <dt className="text-sm text-muted-foreground">Duração total</dt>
            <dd className="font-mono text-xl font-semibold tabular-nums">{formatDuration(elapsed)}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">Ritmo médio</dt>
            <dd className="font-mono text-xl font-semibold tabular-nums">{validDistance ? formatPace(km, elapsed) : "—"}</dd>
          </div>
        </dl>
        <form
          className="grid gap-3"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            if (!validDistance) {
              toast.error("Informe a distância total.");
              return;
            }
            startSaving(async () => {
              timer.clearSavedRun();
              const startedAtIso = startedAt == null ? undefined : new Date(startedAt).toISOString();
              const result = await salvarCorridaIntervalada(workoutId, km, elapsed, startedAtIso);
              if (result && !result.ok) {
                timer.restoreSavedRun();
                toast.error(result.message);
              }
            });
          }}
        >
          <div className="grid gap-2">
            <Label htmlFor="distancia">Distância total (km)</Label>
            <Input id="distancia" type="number" inputMode="decimal" min="0.001" step="any" value={distance} onChange={(event) => setDistance(event.target.value)} />
            {plannedDistance > 0 && (
              <p className="text-xs text-muted-foreground">Ajuste a distância prevista para a que você realmente percorreu.</p>
            )}
          </div>
          {elapsed === 0 && <p className="text-sm text-muted-foreground">O treino precisa durar pelo menos um segundo para ser salvo.</p>}
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={saving || elapsed === 0}>{saving ? "Salvando…" : "Salvar como corrida"}</Button>
            <Button type="button" variant="outline" disabled={saving} onClick={() => { setDistance(defaultDistance); timer.reset(); }}>
              Voltar ao início
            </Button>
          </div>
        </form>
      </section>
    );
  }

  const segment = run ? segments[run.index] : null;
  const next = run ? segments[run.index + 1] : null;
  const phase = segment ? phases[segment.kind] : null;
  const paused = run?.status === "paused";
  const remaining = run ? interval.remainingMs(run, now) : 0;
  const totalRemaining = run ? interval.remainingTotalMs(run, engineSegments, now) : 0;
  const segmentMs = (segment?.duration_seconds ?? 0) * 1000;
  const segmentProgress = segmentMs > 0 ? 1 - remaining / segmentMs : 0;
  const overallProgress = run
    ? manualSegments
      ? (run.index + segmentProgress) / segments.length
      : 1 - totalRemaining / (total * 1000)
    : 0;

  return (
    <section className="grid gap-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">{workoutName}</h1>
        <div className="flex gap-2">
          <Button type="button" size="sm" variant={timer.sound ? "secondary" : "outline"} aria-pressed={timer.sound} onClick={timer.toggleSound}>
            {timer.sound ? <Volume2 aria-hidden /> : <VolumeX aria-hidden />} Som
          </Button>
          <Button type="button" size="sm" variant={timer.vibration ? "secondary" : "outline"} aria-pressed={timer.vibration} onClick={timer.toggleVibration}>
            <Vibrate aria-hidden /> Vibração
          </Button>
        </div>
      </header>

      {run && segment && phase ? (
        <>
          <div className={cn("grid gap-3 rounded-xl border p-5 text-center", phase.panel)}>
            <p className="text-sm font-bold tracking-widest uppercase" aria-live="polite">
              {phase.label}{paused && " · Pausado"}
            </p>
            {segmentMs > 0 ? (
              <>
                <p className="font-mono text-5xl font-bold tabular-nums sm:text-7xl">{formatMs(remaining)}</p>
                <ProgressBar label="Progresso do segmento" fraction={segmentProgress} color={phase.bar} />
              </>
            ) : (
              <>
                <p className="font-mono text-4xl font-bold tabular-nums">{segmentLength(segment)}</p>
                <p className="text-sm">Ao completar a distância, toque em Próximo segmento.</p>
              </>
            )}
          </div>

          <div className="grid gap-4 rounded-xl border bg-card p-4">
            <ProgressBar label="Progresso do treino" fraction={overallProgress} color="bg-brand" />
            <dl className="grid grid-cols-3 gap-2 text-center">
              <div><dt className="text-xs text-muted-foreground">Tempo decorrido</dt><dd className="font-mono tabular-nums">{formatDuration(interval.elapsedSeconds(run, now))}</dd></div>
              <div><dt className="text-xs text-muted-foreground">{manualSegments ? "Restante (por tempo)" : "Restante"}</dt><dd className="font-mono tabular-nums">{formatMs(totalRemaining)}</dd></div>
              <div><dt className="text-xs text-muted-foreground">Segmento</dt><dd className="font-mono tabular-nums">{run.index + 1}/{segments.length}</dd></div>
            </dl>
            <p className="text-sm"><span className="text-muted-foreground">A seguir: </span>
              <strong>{next ? `${phases[next.kind].label} · ${segmentLength(next)}` : "Conclusão do treino"}</strong>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button type="button" variant="outline" size="lg" onClick={timer.togglePause}>
              {paused ? <Play aria-hidden /> : <Pause aria-hidden />} {paused ? "Retomar" : "Pausar"}
            </Button>
            <Button type="button" size="lg" onClick={timer.next} disabled={paused}>
              <SkipForward aria-hidden /> Próximo segmento
            </Button>
            <Button type="button" variant="ghost" className="col-span-2" onClick={timer.finish}>
              <Square aria-hidden /> Encerrar agora
            </Button>
          </div>
        </>
      ) : (
        <div className="grid gap-4 rounded-xl border border-brand/30 bg-card p-5">
          <p className="text-sm font-semibold text-brand">Tudo pronto para correr?</p>
          <p className="text-sm text-muted-foreground">
            {segments.length} segmentos
            {total > 0 && ` · ${formatDuration(total)} ${manualSegments ? "cronometrados" : "previstos"}`}
            {plannedDistance > 0 && ` · ${plannedDistance.toLocaleString("pt-BR")} km ${targetDistanceKm ? "de meta" : "planejados"}`}
          </p>
          <p className="text-sm">Primeiro segmento: <strong>{phases[segments[0].kind].label} · {segmentLength(segments[0])}</strong></p>
          <Button type="button" size="lg" onClick={timer.start}><Play aria-hidden /> Iniciar treino</Button>
        </div>
      )}
    </section>
  );
}
