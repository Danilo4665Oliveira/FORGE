import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { playCue, unlockAudio, vibrateCue } from "@/features/timers/cues";
import type { RunningWorkoutSegment } from "@/types/workout";
import { salvarCorridaIntervalada } from "../actions";
import { IntervalRunner } from "./interval-runner";

vi.mock("../actions", () => ({ salvarCorridaIntervalada: vi.fn() }));
vi.mock("@/features/timers/cues", () => ({
  unlockAudio: vi.fn().mockResolvedValue(undefined),
  playCue: vi.fn(),
  vibrateCue: vi.fn(),
}));

const workoutId = "intervalado";
const storageKey = `forge:interval-run:${workoutId}`;
const segments: RunningWorkoutSegment[] = [
  {
    id: "correr", kind: "trabalho", workout_id: workoutId, user_id: "user",
    position: 0, duration_seconds: 5, distance_km: null,
    target_pace_seconds_per_km: null, created_at: "",
  },
  {
    id: "andar", kind: "recuperacao", workout_id: workoutId, user_id: "user",
    position: 1, duration_seconds: 5, distance_km: null,
    target_pace_seconds_per_km: null, created_at: "",
  },
];

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
  vi.useFakeTimers();
  vi.setSystemTime(1_000_000);
});

afterEach(() => {
  vi.useRealTimers();
});

describe("corrida intervalada guiada", () => {
  it("aguarda o início, sinaliza a contagem e as fases, e prepara o resumo", async () => {
    const runner = <IntervalRunner workoutId={workoutId} segments={segments} targetDistanceKm={3} />;
    const { unmount } = render(runner);
    expect(screen.getByText(/2 segmentos · 0:10 previstos · 3 km de meta/)).toBeInTheDocument();
    expect(localStorage.getItem(storageKey)).toBeNull();

    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Iniciar treino" })));
    expect(unlockAudio).toHaveBeenCalledOnce();
    expect(playCue).toHaveBeenCalledWith("work");
    expect(vibrateCue).toHaveBeenCalledWith("work");

    act(() => vi.advanceTimersByTime(4_800));
    expect(vi.mocked(playCue).mock.calls.filter(([kind]) => kind === "countdown")).toHaveLength(3);
    act(() => vi.advanceTimersByTime(200));
    expect(screen.getByText("Andar / Recuperar")).toBeInTheDocument();
    expect(playCue).toHaveBeenCalledWith("rest");
    expect(vibrateCue).toHaveBeenCalledWith("rest");

    act(() => vi.advanceTimersByTime(5000));
    expect(screen.getByText("Treino concluído!")).toBeInTheDocument();
    expect(playCue).toHaveBeenCalledWith("finish");
    expect(screen.getByLabelText("Distância total (km)")).toHaveValue(3);
    expect(localStorage.getItem(storageKey)).not.toBeNull();

    unmount();
    vi.setSystemTime(1_100_000);
    render(runner);
    expect(screen.getByText("Treino concluído!")).toBeInTheDocument();
    expect(screen.getByText("0:10")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Voltar ao início" }));
    expect(localStorage.getItem(storageKey)).toBeNull();
  });

  it("restaura um treino pausado sem contar o tempo fora da página", async () => {
    const runner = <IntervalRunner workoutId={workoutId} segments={segments} targetDistanceKm={3} />;
    const { unmount } = render(runner);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Iniciar treino" })));
    act(() => vi.advanceTimersByTime(1000));
    fireEvent.click(screen.getByRole("button", { name: "Pausar" }));
    unmount();

    vi.setSystemTime(1_100_000);
    render(runner);
    expect(screen.getByRole("button", { name: "Retomar" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Encerrar agora" }));
    expect(screen.getByText("0:01")).toBeInTheDocument();
    expect(localStorage.getItem(storageKey)).not.toBeNull();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Salvar como corrida" })));
    expect(salvarCorridaIntervalada).toHaveBeenCalledWith(workoutId, 3, 1, new Date(1_000_000).toISOString());
  });

  it("mantém o resumo após erro de salvamento e limpa ao salvar", async () => {
    vi.mocked(salvarCorridaIntervalada)
      .mockResolvedValueOnce({ ok: false, message: "Erro ao salvar" })
      .mockResolvedValueOnce({ ok: true });
    render(<IntervalRunner workoutId={workoutId} segments={segments} targetDistanceKm={3} />);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Iniciar treino" })));
    act(() => vi.advanceTimersByTime(1000));
    fireEvent.click(screen.getByRole("button", { name: "Encerrar agora" }));

    const save = screen.getByRole("button", { name: "Salvar como corrida" });
    await act(async () => fireEvent.click(save));
    expect(localStorage.getItem(storageKey)).not.toBeNull();
    await act(async () => fireEvent.click(save));
    expect(localStorage.getItem(storageKey)).toBeNull();
  });

  it.each(["pointerdown", "keydown"])("desbloqueia o áudio com o primeiro %s após recarregar", async (gesture) => {
    const runner = <IntervalRunner workoutId={workoutId} segments={segments} />;
    const initial = render(runner);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Iniciar treino" })));
    initial.unmount();
    vi.mocked(unlockAudio).mockClear();

    const restored = render(runner);
    expect(unlockAudio).not.toHaveBeenCalled();
    restored.unmount();
    fireEvent(window, new Event(gesture));
    expect(unlockAudio).not.toHaveBeenCalled();

    render(runner);
    fireEvent(window, new Event(gesture));
    fireEvent.pointerDown(window);
    fireEvent.keyDown(window);
    expect(unlockAudio).toHaveBeenCalledOnce();

    fireEvent.click(screen.getByRole("button", { name: "Próximo segmento" }));
    expect(unlockAudio).toHaveBeenCalledTimes(2);
  });

  it("ignora um estado inválido e não inicia um treino vazio", () => {
    localStorage.setItem(storageKey, "{");
    const { unmount } = render(<IntervalRunner workoutId={workoutId} segments={segments} />);
    expect(screen.getByRole("button", { name: "Iniciar treino" })).toBeInTheDocument();
    unmount();
    render(<IntervalRunner workoutId={workoutId} segments={[]} />);
    expect(screen.getByText("Este treino não tem segmentos.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Iniciar treino" })).not.toBeInTheDocument();
  });
});
