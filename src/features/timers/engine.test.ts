import { describe, expect, it } from "vitest";
import {
  addTime,
  idle,
  isActive,
  pause,
  reconcile,
  remainingMs,
  resume,
  skip,
  start,
  toggle,
} from "./engine";

const T0 = 1_000_000; // relógio base arbitrário (ms)

describe("engine de cronômetros", () => {
  it("start cria um timer rodando com endsAt = now + duração", () => {
    const s = start(90_000, T0);
    expect(s).toEqual({ status: "running", endsAt: T0 + 90_000 });
    expect(remainingMs(s, T0)).toBe(90_000);
  });

  it("o restante diminui conforme o relógio avança", () => {
    const s = start(90_000, T0);
    expect(remainingMs(s, T0 + 30_000)).toBe(60_000);
    expect(remainingMs(s, T0 + 90_000)).toBe(0);
    expect(remainingMs(s, T0 + 120_000)).toBe(0); // nunca negativo
  });

  it("pause guarda o restante e resume retoma a partir do novo now", () => {
    const run = start(90_000, T0);
    const paused = pause(run, T0 + 20_000);
    expect(paused).toEqual({ status: "paused", remainingMs: 70_000 });
    // tempo passa enquanto pausado — não conta
    const resumed = resume(paused, T0 + 50_000);
    expect(resumed).toEqual({ status: "running", endsAt: T0 + 50_000 + 70_000 });
    expect(remainingMs(resumed, T0 + 50_000)).toBe(70_000);
  });

  it("addTime soma 15s rodando e pausado; não fica negativo", () => {
    const run = start(10_000, T0);
    expect(addTime(run, 15_000, T0)).toEqual({ status: "running", endsAt: T0 + 25_000 });
    const paused = pause(run, T0);
    expect(addTime(paused, 15_000, T0)).toEqual({ status: "paused", remainingMs: 25_000 });
    expect(addTime(paused, -999_999, T0)).toEqual({ status: "paused", remainingMs: 0 });
  });

  it("reconcile marca como finished quando o tempo acabou", () => {
    const s = start(5_000, T0);
    expect(reconcile(s, T0 + 4_999)).toBe(s); // ainda rodando
    expect(reconcile(s, T0 + 5_000)).toEqual({ status: "finished" });
    // reconciliação após longa ausência (app em segundo plano)
    expect(reconcile(s, T0 + 10 * 60_000)).toEqual({ status: "finished" });
  });

  it("skip finaliza; idle e finished não têm restante", () => {
    expect(skip()).toEqual({ status: "finished" });
    expect(remainingMs(idle, T0)).toBe(0);
    expect(remainingMs({ status: "finished" }, T0)).toBe(0);
  });

  it("toggle alterna entre running e paused", () => {
    const run = start(60_000, T0);
    const paused = toggle(run, T0 + 10_000);
    expect(paused.status).toBe("paused");
    const resumed = toggle(paused, T0 + 20_000);
    expect(resumed.status).toBe("running");
    expect(remainingMs(resumed, T0 + 20_000)).toBe(50_000);
  });

  it("isActive só para running/paused", () => {
    expect(isActive(start(1, T0))).toBe(true);
    expect(isActive(pause(start(1, T0), T0))).toBe(true);
    expect(isActive(idle)).toBe(false);
    expect(isActive({ status: "finished" })).toBe(false);
  });

  it("operações em estados inválidos não alteram o estado", () => {
    expect(pause(idle, T0)).toBe(idle);
    expect(resume(idle, T0)).toBe(idle);
    expect(addTime(idle, 5_000, T0)).toBe(idle);
  });
});
