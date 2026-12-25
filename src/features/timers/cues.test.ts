import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

describe("sinais do intervalado", () => {
  it("não depende das APIs de áudio ou vibração", async () => {
    vi.stubGlobal("AudioContext", undefined);
    vi.stubGlobal("navigator", {});
    const { unlockAudio, playCue, vibrateCue } = await import("./cues");
    await expect(unlockAudio()).resolves.toBeUndefined();
    expect(() => playCue("work")).not.toThrow();
    expect(() => vibrateCue("work")).not.toThrow();
  });

  it("tolera o bloqueio de áudio e não reproduz com o contexto suspenso", async () => {
    const createOscillator = vi.fn();
    vi.stubGlobal("AudioContext", class {
      state = "suspended";
      resume = vi.fn().mockRejectedValue(new Error("bloqueado"));
      createOscillator = createOscillator;
    });
    const { unlockAudio, playCue } = await import("./cues");
    await expect(unlockAudio()).resolves.toBeUndefined();
    playCue("work");
    expect(createOscillator).not.toHaveBeenCalled();
  });

  it("toca sequências distintas para correr, andar, contagem e conclusão", async () => {
    function oscillator() {
      return { frequency: { value: 0 }, connect: vi.fn(), start: vi.fn(), stop: vi.fn() };
    }
    const createOscillator = vi.fn(oscillator);
    vi.stubGlobal("AudioContext", class {
      state = "running";
      currentTime = 5;
      createOscillator = createOscillator;
      createGain() {
        return { connect: vi.fn(), gain: { setValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn() } };
      }
    });
    const { unlockAudio, playCue } = await import("./cues");
    await unlockAudio();
    playCue("work");
    playCue("rest");
    playCue("countdown");
    playCue("finish");
    expect(createOscillator.mock.results.map(({ value }) => value.frequency.value)).toEqual([
      660, 880, 523, 392, 740, 523, 659, 784,
    ]);
  });

  it("distingue os padrões de vibração", async () => {
    const vibrate = vi.fn();
    vi.stubGlobal("navigator", { vibrate });
    const { vibrateCue } = await import("./cues");
    vibrateCue("work");
    vibrateCue("rest");
    expect(vibrate).toHaveBeenNthCalledWith(1, [130, 60, 130]);
    expect(vibrate).toHaveBeenNthCalledWith(2, 220);
  });
});
