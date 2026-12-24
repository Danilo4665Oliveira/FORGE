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
};

function endsForTimed(seg: IntervalSegment, from: number): number | null {
  return seg.durationSeconds != null ? from + seg.durationSeconds * 1000 : null;
}

export function startRun(segments: IntervalSegment[], now: number): IntervalRun {
  if (segments.length === 0) {
    return { status: "finished", index: 0, segmentEndsAt: null, pausedRemainingMs: null, startedAt: now };
  }
  return {
    status: "running",
    index: 0,
    segmentEndsAt: endsForTimed(segments[0], now),
    pausedRemainingMs: null,
    startedAt: now,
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
      index = nextIndex;
      segmentEndsAt = null;
      break;
    }
    const next = segments[nextIndex];
    // Encadeia a partir do fim previsto do segmento anterior (linha do
    // tempo contínua), não a partir de `now`.
    segmentEndsAt = next.durationSeconds != null ? segmentEndsAt + next.durationSeconds * 1000 : null;
    index = nextIndex;
  }

  const status: IntervalRun["status"] = index >= segments.length ? "finished" : "running";
  return { ...state, index, segmentEndsAt, status };
}

// Avança manualmente (segmento por distância, ou pular o atual).
export function advanceManual(state: IntervalRun, segments: IntervalSegment[], now: number): IntervalRun {
  if (state.status !== "running") return state;
  const nextIndex = state.index + 1;
  if (nextIndex >= segments.length) {
    return { ...state, index: nextIndex, segmentEndsAt: null, status: "finished" };
  }
  return { ...state, index: nextIndex, segmentEndsAt: endsForTimed(segments[nextIndex], now) };
}

export function pause(state: IntervalRun, now: number): IntervalRun {
  if (state.status !== "running") return state;
  const pausedRemainingMs = state.segmentEndsAt != null ? Math.max(0, state.segmentEndsAt - now) : null;
  return { ...state, status: "paused", pausedRemainingMs, segmentEndsAt: null };
}

export function resume(state: IntervalRun, now: number): IntervalRun {
  if (state.status !== "paused") return state;
  const segmentEndsAt = state.pausedRemainingMs != null ? now + state.pausedRemainingMs : null;
  return { ...state, status: "running", segmentEndsAt, pausedRemainingMs: null };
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
  return Math.max(0, Math.round((now - state.startedAt) / 1000));
}

export function currentIndex(state: IntervalRun): number {
  return state.index;
}
