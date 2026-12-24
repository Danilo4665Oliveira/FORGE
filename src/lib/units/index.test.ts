import { describe, expect, it } from "vitest";
import { formatDuration, formatMs, formatPace, formatWeight } from "./index";

describe("formatDuration", () => {
  it("formata mm:ss", () => {
    expect(formatDuration(90)).toBe("1:30");
    expect(formatDuration(5)).toBe("0:05");
    expect(formatDuration(0)).toBe("0:00");
  });
  it("usa h:mm:ss acima de 1 hora", () => {
    expect(formatDuration(3661)).toBe("1:01:01");
  });
  it("não aceita negativo", () => {
    expect(formatDuration(-10)).toBe("0:00");
  });
});

describe("formatMs", () => {
  it("arredonda para cima ao segundo", () => {
    expect(formatMs(89_100)).toBe("1:30");
    expect(formatMs(1)).toBe("0:01");
  });
});

describe("formatWeight", () => {
  it("formata kg", () => {
    expect(formatWeight(60)).toBe("60 kg");
    expect(formatWeight(62.5)).toBe("62.5 kg");
    expect(formatWeight(null)).toBe("—");
  });
});

describe("formatPace", () => {
  it("calcula min/km", () => {
    expect(formatPace(5, 1500)).toBe("5:00 /km");
    expect(formatPace(0, 100)).toBe("—");
  });
});
