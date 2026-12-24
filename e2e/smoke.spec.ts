import { test, expect } from "@playwright/test";

// Teste e2e de fumaça da Etapa 0 (Fundação).
// Não valida regra de negócio: apenas confirma que o app sobe,
// está em pt-BR, no tema escuro, e que o manifest do PWA é válido.

test("página inicial carrega em pt-BR e tema escuro", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/FORGE/);
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  await expect(page.locator("html")).toHaveClass(/dark/);
  await expect(page.getByRole("heading", { name: "FORGE" })).toBeVisible();
});

test("manifest do PWA é servido e válido", async ({ request }) => {
  const res = await request.get("/manifest.webmanifest");
  expect(res.ok()).toBeTruthy();
  const manifest = await res.json();
  expect(manifest.name).toBe("FORGE");
  expect(manifest.display).toBe("standalone");
  expect(manifest.icons.length).toBeGreaterThanOrEqual(2);
});
