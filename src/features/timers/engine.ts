// Motor de cronômetros do FORGE — funções puras, sem React.
// A fonte da verdade é o horário de término (timestamp epoch em ms),
// NUNCA um contador decrementado em memória. Isso garante que o estado
// seja reconciliável após recarregar a página ou voltar ao app.
// Todas as funções recebem `now` (Date.now()) como parâmetro, para que
// os testes usem um relógio controlado.

export type TimerState =
  | { status: "idle" }
  | { status: "running"; endsAt: number }
  | { status: "paused"; remainingMs: number }
  | { status: "finished" };

export const idle: TimerState = { status: "idle" };

export function start(durationMs: number, now: number): TimerState {
  const d = Math.max(0, Math.round(durationMs));
  return { status: "running", endsAt: now + d };
}

export function pause(state: TimerState, now: number): TimerState {
  if (state.status !== "running") return state;
  return { status: "paused", remainingMs: Math.max(0, state.endsAt - now) };
}

export function resume(state: TimerState, now: number): TimerState {
  if (state.status !== "paused") return state;
  return { status: "running", endsAt: now + state.remainingMs };
}

export function toggle(state: TimerState, now: number): TimerState {
  if (state.status === "running") return pause(state, now);
  if (state.status === "paused") return resume(state, now);
  return state;
}

// Soma (ou subtrai) tempo ao cronômetro, mantendo o estado atual.
export function addTime(state: TimerState, deltaMs: number, now: number): TimerState {
  if (state.status === "running") {
    const endsAt = Math.max(now, state.endsAt + deltaMs);
    return { status: "running", endsAt };
  }
  if (state.status === "paused") {
    return { status: "paused", remainingMs: Math.max(0, state.remainingMs + deltaMs) };
  }
  return state;
}

export function skip(): TimerState {
  return { status: "finished" };
}

export function reset(): TimerState {
  return { status: "idle" };
}

// Tempo restante em ms (nunca negativo). Reconcilia implicitamente o fim.
export function remainingMs(state: TimerState, now: number): number {
  switch (state.status) {
    case "running":
      return Math.max(0, state.endsAt - now);
    case "paused":
      return Math.max(0, state.remainingMs);
    default:
      return 0;
  }
}

// Marca como concluído quando o tempo acabou. Deve ser chamada ao montar
// o app, em visibilitychange, pageshow e focus.
export function reconcile(state: TimerState, now: number): TimerState {
  if (state.status === "running" && now >= state.endsAt) {
    return { status: "finished" };
  }
  return state;
}

export function isActive(state: TimerState): boolean {
  return state.status === "running" || state.status === "paused";
}
