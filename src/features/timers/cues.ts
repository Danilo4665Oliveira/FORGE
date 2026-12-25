export type CueKind = "work" | "rest" | "warmup" | "cooldown" | "countdown" | "finish";

const tones: Record<CueKind, { frequencies: number[]; length: number; volume: number }> = {
  work: { frequencies: [660, 880], length: 0.13, volume: 0.2 },
  rest: { frequencies: [523, 392], length: 0.15, volume: 0.12 },
  warmup: { frequencies: [494], length: 0.18, volume: 0.14 },
  cooldown: { frequencies: [330], length: 0.22, volume: 0.14 },
  countdown: { frequencies: [740], length: 0.06, volume: 0.12 },
  finish: { frequencies: [523, 659, 784], length: 0.2, volume: 0.16 },
};

const vibrations: Record<CueKind, number | number[]> = {
  work: [130, 60, 130],
  rest: 220,
  warmup: 110,
  cooldown: [90, 80, 180],
  countdown: 35,
  finish: [180, 70, 180, 70, 300],
};

let audio: AudioContext | undefined;

export async function unlockAudio(): Promise<void> {
  if (typeof AudioContext === "undefined") return;
  try {
    audio ??= new AudioContext();
    if (audio.state !== "running") await audio.resume();
  } catch {
    // A reprodução pode ser bloqueada pelo navegador.
  }
}

export function playCue(kind: CueKind): void {
  const context = audio;
  if (context?.state !== "running") return;
  const { frequencies, length, volume } = tones[kind];
  frequencies.forEach((frequency, index) => {
    const start = context.currentTime + index * (length + 0.045);
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.015);
    gain.gain.linearRampToValueAtTime(0, start + length);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.onended = () => {
      oscillator.disconnect();
      gain.disconnect();
    };
    oscillator.start(start);
    oscillator.stop(start + length);
  });
}

export function vibrateCue(kind: CueKind): void {
  if (typeof navigator !== "undefined") navigator.vibrate?.(vibrations[kind]);
}
