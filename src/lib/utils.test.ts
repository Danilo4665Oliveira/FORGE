import { describe, expect, it } from "vitest";
import { cn } from "./utils";

// Teste unitário de fumaça (Etapa 0). Valida o utilitário `cn`
// gerado pelo shadcn/ui e confirma que a infra do Vitest funciona.
describe("cn", () => {
  it("combina classes", () => {
    expect(cn("a", "b")).toBe("a b");
  });

  it("resolve condicionais e remove valores falsos", () => {
    expect(cn("a", false && "b", undefined, "c")).toBe("a c");
  });

  it("mescla classes conflitantes do Tailwind (a última vence)", () => {
    expect(cn("px-2", "px-4")).toBe("px-4");
  });
});
