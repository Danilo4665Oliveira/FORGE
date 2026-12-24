import { afterEach, describe, expect, it, vi } from "vitest";
import { resolveImageUrl } from "./index";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("resolveImageUrl", () => {
  it("public_asset retorna o caminho em /public", () => {
    expect(
      resolveImageUrl({
        storage_provider: "public_asset",
        public_asset_path: "/exercicios/supino.webp",
        storage_bucket: null,
        storage_path: null,
        external_url: null,
      }),
    ).toBe("/exercicios/supino.webp");
  });

  it("external_url retorna a URL externa", () => {
    expect(
      resolveImageUrl({
        storage_provider: "external_url",
        public_asset_path: null,
        storage_bucket: null,
        storage_path: null,
        external_url: "https://exemplo.com/a.png",
      }),
    ).toBe("https://exemplo.com/a.png");
  });

  it("supabase_storage monta a URL pública quando há env", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://proj.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "sb_publishable_x");
    expect(
      resolveImageUrl({
        storage_provider: "supabase_storage",
        public_asset_path: null,
        storage_bucket: "exercicios",
        storage_path: "user/a.webp",
        external_url: null,
      }),
    ).toBe("https://proj.supabase.co/storage/v1/object/public/exercicios/user/a.webp");
  });

  it("supabase_storage retorna null sem env", () => {
    expect(
      resolveImageUrl({
        storage_provider: "supabase_storage",
        public_asset_path: null,
        storage_bucket: "exercicios",
        storage_path: "user/a.webp",
        external_url: null,
      }),
    ).toBeNull();
  });
});
