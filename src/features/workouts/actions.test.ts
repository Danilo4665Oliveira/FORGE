import { afterEach, describe, expect, it, vi } from "vitest";
import { salvarCorridaIntervalada } from "./actions";

const { insert } = vi.hoisted(() => ({ insert: vi.fn().mockResolvedValue({ error: null }) }));

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: () => { throw new Error("redirecionamento"); },
}));
vi.mock("@/lib/auth/dal", () => ({ getCurrentUser: async () => ({ id: "user" }) }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({ from: () => ({ insert }) }),
}));

afterEach(() => {
  vi.useRealTimers();
  vi.clearAllMocks();
});

describe("salvarCorridaIntervalada", () => {
  it.each([
    ["2026-12-24T12:00:00.000Z", "2026-12-24T12:00:00.000Z"],
    [undefined, "2026-12-24T12:02:00.000Z"],
    ["inválido", "2026-12-24T12:02:00.000Z"],
  ])("salva o início informado (%s) ou usa a duração como alternativa", async (provided, expected) => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-24T12:03:00.000Z"));

    await expect(salvarCorridaIntervalada("treino", 3, 60, provided)).rejects.toThrow("redirecionamento");
    expect(insert).toHaveBeenCalledOnce();
    expect(insert).toHaveBeenCalledWith(expect.objectContaining({
      started_at: expected,
      duration_seconds: 60,
    }));
  });
});
