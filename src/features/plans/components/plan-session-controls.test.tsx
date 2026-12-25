import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ActiveSessionBanner, StartPlanForm } from "./plan-session-controls";

vi.mock("@/features/sessions/actions", () => ({ iniciarSessao: vi.fn() }));

describe("controles de treino das fichas", () => {
  it("permite iniciar a ficha quando não há treino em andamento", () => {
    render(<>
      <ActiveSessionBanner sessionId={null} />
      <StartPlanForm planId="ficha-a" hasActiveSession={false} label="Iniciar" />
    </>);

    const button = screen.getByRole("button", { name: "Iniciar" });
    expect(button.closest("form")).toHaveFormValues({ planId: "ficha-a" });
    expect(screen.queryByRole("link", { name: "Continuar treino" })).not.toBeInTheDocument();
  });

  it("direciona para a sessão ativa sem oferecer iniciar outra ficha", () => {
    render(<>
      <ActiveSessionBanner sessionId="sessao-ativa" />
      <StartPlanForm planId="ficha-b" hasActiveSession label="Iniciar treino" />
    </>);

    expect(screen.getByText("Treino em andamento")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Continuar treino" }))
      .toHaveAttribute("href", "/musculacao/sessao/sessao-ativa");
    expect(screen.queryByRole("button", { name: "Iniciar treino" })).not.toBeInTheDocument();
  });
});
