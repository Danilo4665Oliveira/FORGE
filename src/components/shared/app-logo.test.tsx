import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AppLogo } from "./app-logo";

// Teste de componente de fumaça (Etapa 0). Garante que a infra de
// render de componentes (Vitest + React Testing Library) funciona.
describe("AppLogo", () => {
  it("renderiza a marca FORGE com rótulo acessível", () => {
    render(<AppLogo />);
    expect(screen.getByLabelText("FORGE")).toBeInTheDocument();
  });

  it("aceita classes adicionais", () => {
    render(<AppLogo className="extra" />);
    expect(screen.getByLabelText("FORGE")).toHaveClass("extra");
  });
});
