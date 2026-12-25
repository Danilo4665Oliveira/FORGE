// Sequenciador de treinos intervalados — funções puras, baseadas em
// timestamps. Segmentos por tempo têm contagem; segmentos por distância
// (duração nula) avançam manualmente. A reconciliação avança VÁRIOS
// segmentos por tempo de uma vez quando o app ficou em segundo plano,
// encadeando o fim de cada um (endsAt) para não perder tempo no caminho.

export type IntervalSegment = {
  // duração em segundos; null = segmento por distância (avanço manual).
  durationSeconds: number | null;
};

export type IntervalRun = {
  status: "running" | "paused" | "finished";
  index: number; // segmento atual; === segments.length quando finalizado
  segmentEndsAt: number | null; // epoch ms, para segmento por tempo em curso
  pausedRemainingMs: number | null;
  startedAt: number;
  pausedTotalMs: number;
  pausedAt: number | null;
  finishedAt: number | null;
};

function endsForTimed(seg: IntervalSegment, from: number): number | null {
  return seg.durationSeconds != null ? from + seg.durationSeconds * 1000 : null;
}

export function startRun(segments: IntervalSegment[], now: number): IntervalRun {
  return {
    status: segments.length ? "running" : "finished",
    index: 0,
    segmentEndsAt: segments.length ? endsForTimed(segments[0], now) : null,
    pausedRemainingMs: null,
    startedAt: now,
    pausedTotalMs: 0,
    pausedAt: null,
    finishedAt: segments.length ? null : now,
  };
}

export function reconcile(state: IntervalRun, segments: IntervalSegment[], now: number): IntervalRun {
  if (state.status !== "running") return state;

  let index = state.index;
  let segmentEndsAt = state.segmentEndsAt;

  // Avança enquanto o segmento atual é por tempo e já venceu.
  while (
    index < segments.length &&
    segments[index].durationSeconds != null &&
    segmentEndsAt != null &&
    now >= segmentEndsAt
  ) {
    const nextIndex = index + 1;
    if (nextIndex >= segments.length) {
      return finishRun(state, segments, segmentEndsAt);
    }
    const next = segments[nextIndex];
    // Encadeia a partir do fim previsto do segmento anterior (linha do
    // tempo contínua), não a partir de `now`.
    segmentEndsAt = next.durationSeconds != null ? segmentEndsAt + next.durationSeconds * 1000 : null;
    index = nextIndex;
  }

  return index === state.index ? state : { ...state, index, segmentEndsAt };
}

// Avança manualmente (segmento por distância, ou pular o atual).
export function advanceManual(state: IntervalRun, segments: IntervalSegment[], now: number): IntervalRun {
  if (state.status !== "running") return state;
  const nextIndex = state.index + 1;
  if (nextIndex >= segments.length) {
    return finishRun(state, segments, now);
  }
  return { ...state, index: nextIndex, segmentEndsAt: endsForTimed(segments[nextIndex], now) };
}

export function pause(state: IntervalRun, now: number): IntervalRun {
  if (state.status !== "running") return state;
  const pausedRemainingMs = state.segmentEndsAt != null ? Math.max(0, state.segmentEndsAt - now) : null;
  return { ...state, status: "paused", pausedRemainingMs, segmentEndsAt: null, pausedAt: now };
}

export function resume(state: IntervalRun, now: number): IntervalRun {
  if (state.status !== "paused") return state;
  const segmentEndsAt = state.pausedRemainingMs != null ? now + state.pausedRemainingMs : null;
  return {
    ...state,
    status: "running",
    segmentEndsAt,
    pausedRemainingMs: null,
    pausedTotalMs: state.pausedTotalMs + Math.max(0, now - (state.pausedAt ?? now)),
    pausedAt: null,
  };
}

export function finishRun(state: IntervalRun, segments: IntervalSegment[], now: number): IntervalRun {
  if (state.status === "finished") return state;
  return {
    ...state,
    status: "finished",
    index: segments.length,
    segmentEndsAt: null,
    pausedRemainingMs: null,
    pausedAt: null,
    finishedAt: state.pausedAt ?? now,
  };
}

export function remainingMs(state: IntervalRun, now: number): number {
  if (state.status === "running" && state.segmentEndsAt != null) {
    return Math.max(0, state.segmentEndsAt - now);
  }
  if (state.status === "paused" && state.pausedRemainingMs != null) {
    return Math.max(0, state.pausedRemainingMs);
  }
  return 0;
}

export function elapsedSeconds(state: IntervalRun, now: number): number {
  const end = state.finishedAt ?? state.pausedAt ?? now;
  return Math.max(0, Math.round((end - state.startedAt - state.pausedTotalMs) / 1000));
}

export function totalDurationSeconds(segments: IntervalSegment[]): number {
  return segments.reduce((total, segment) => total + (segment.durationSeconds ?? 0), 0);
}

export function remainingTotalMs(state: IntervalRun, segments: IntervalSegment[], now: number): number {
  const current = reconcile(state, segments, now);
  if (current.status === "finished") return 0;
  return remainingMs(current, now) + totalDurationSeconds(segments.slice(current.index + 1)) * 1000;
}

export function currentIndex(state: IntervalRun): number {
  return state.index;
}
