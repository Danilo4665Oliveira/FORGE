import { describe, expect, it } from "vitest";
import {
  advanceManual,
  elapsedSeconds,
  finishRun,
  pause,
  reconcile,
  remainingMs,
  remainingTotalMs,
  resume,
  startRun,
  totalDurationSeconds,
  type IntervalSegment,
} from "./interval";

const T0 = 1_000_000;

// aquecimento 60s, trabalho 30s, recuperação 30s, trabalho 30s, desaquecimento 60s
const porTempo: IntervalSegment[] = [
  { durationSeconds: 60 },
  { durationSeconds: 30 },
  { durationSeconds: 30 },
  { durationSeconds: 30 },
  { durationSeconds: 60 },
];

describe("sequenciador de intervalados", () => {
  it("startRun começa no segmento 0 por tempo", () => {
    const s = startRun(porTempo, T0);
    expect(s.status).toBe("running");
    expect(s.index).toBe(0);
    expect(s.segmentEndsAt).toBe(T0 + 60_000);
    expect(remainingMs(s, T0)).toBe(60_000);
  });

  it("não avança no meio do segmento", () => {
    const s = reconcile(startRun(porTempo, T0), porTempo, T0 + 30_000);
    expect(s.index).toBe(0);
  });

  it("avança VÁRIOS segmentos de uma vez após ausência longa, encadeando o tempo", () => {
    const s = reconcile(startRun(porTempo, T0), porTempo, T0 + 130_000);
    // passou aquecimento(60), trabalho(90), recuperação(120) → está no 2º trabalho
    expect(s.index).toBe(3);
    expect(s.segmentEndsAt).toBe(T0 + 150_000);
    expect(remainingMs(s, T0 + 130_000)).toBe(20_000);
    expect(s.status).toBe("running");
  });

  it("finaliza quando o tempo total passou", () => {
    const s = reconcile(startRun(porTempo, T0), porTempo, T0 + 210_000);
    expect(s.status).toBe("finished");
    expect(s.index).toBe(porTempo.length);
  });

  it("para a reconciliação ao chegar num segmento por distância (manual)", () => {
    const comDistancia: IntervalSegment[] = [
      { durationSeconds: 30 },
      { durationSeconds: null }, // por distância
      { durationSeconds: 30 },
    ];
    const s = reconcile(startRun(comDistancia, T0), comDistancia, T0 + 40_000);
    expect(s.index).toBe(1);
    expect(s.segmentEndsAt).toBeNull();
    expect(s.status).toBe("running");

    // avanço manual inicia o próximo segmento por tempo
    const s2 = advanceManual(s, comDistancia, T0 + 50_000);
    expect(s2.index).toBe(2);
    expect(s2.segmentEndsAt).toBe(T0 + 50_000 + 30_000);
  });

  it("advanceManual no último segmento finaliza", () => {
    const umso: IntervalSegment[] = [{ durationSeconds: null }];
    const s = advanceManual(startRun(umso, T0), umso, T0 + 10_000);
    expect(s.status).toBe("finished");
  });

  it("pause/resume preserva o restante do segmento", () => {
    const run = startRun(porTempo, T0);
    const paused = pause(run, T0 + 20_000);
    expect(paused.status).toBe("paused");
    expect(paused.pausedRemainingMs).toBe(40_000);
    const resumed = resume(paused, T0 + 100_000);
    expect(resumed.status).toBe("running");
    expect(remainingMs(resumed, T0 + 100_000)).toBe(40_000);
  });

  it("workout vazio começa finalizado", () => {
    expect(startRun([], T0).status).toBe("finished");
  });

  it("exclui pausas e congela o tempo ao encerrar durante outra pausa", () => {
    const paused = pause(startRun(porTempo, T0), T0 + 20_000);
    expect(elapsedSeconds(paused, T0 + 40_000)).toBe(20);
    const resumed = resume(paused, T0 + 40_000);
    expect(elapsedSeconds(resumed, T0 + 50_000)).toBe(30);
    const pausedAgain = pause(resumed, T0 + 50_000);
    expect(elapsedSeconds(finishRun(pausedAgain, porTempo, T0 + 70_000), T0 + 90_000)).toBe(30);
  });

  it("usa o fim previsto mesmo se o último tique chegar atrasado", () => {
    const run = reconcile(startRun(porTempo, T0), porTempo, T0 + 250_000);
    expect(elapsedSeconds(run, T0 + 300_000)).toBe(210);
    expect(remainingTotalMs(run, porTempo, T0 + 300_000)).toBe(0);
  });

  it("soma só trechos cronometrados e preserva o restante em pausa", () => {
    const segments = [{ durationSeconds: 20 }, { durationSeconds: null }, { durationSeconds: 30 }];
    const run = startRun(segments, T0);
    expect(totalDurationSeconds(segments)).toBe(50);
    expect(remainingTotalMs(run, segments, T0 + 10_000)).toBe(40_000);
    expect(remainingTotalMs(pause(run, T0 + 10_000), segments, T0 + 80_000)).toBe(40_000);
    expect(remainingTotalMs(run, segments, T0 + 25_000)).toBe(30_000);
    expect(remainingTotalMs(startRun([], T0), [], T0)).toBe(0);
  });
});
