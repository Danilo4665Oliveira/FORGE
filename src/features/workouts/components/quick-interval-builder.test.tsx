import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { criarTreinoIntervalado } from "../actions";
import { QuickIntervalBuilder } from "./quick-interval-builder";

vi.mock("../actions", () => ({ criarTreinoIntervalado: vi.fn().mockResolvedValue({ ok: true }) }));

afterEach(() => vi.clearAllMocks());

describe("montador de intervalados", () => {
  it("preenche o preset, atualiza a prévia e envia a intenção de editar", async () => {
    render(<QuickIntervalBuilder />);
    expect(screen.getByText("24 segmentos · 18:00 previstos")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /5 km · 2 min correndo/ }));
    expect(screen.getByText("20 segmentos · 30:00 previstos")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Salvar e editar" }));
    await waitFor(() => expect(criarTreinoIntervalado).toHaveBeenCalledOnce());
    const formData = vi.mocked(criarTreinoIntervalado).mock.calls[0][1];
    expect(formData.get("intent")).toBe("editar");
    expect(formData.get("targetDistanceKm")).toBe("5");
    expect(formData.get("workMinutes")).toBe("2");
  });

  it("não envia o formulário sem nome", async () => {
    render(<QuickIntervalBuilder />);
    fireEvent.change(screen.getByLabelText("Nome do treino"), { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: "Iniciar treino agora" }));
    expect(await screen.findByText("Informe o nome do treino.")).toBeInTheDocument();
    expect(criarTreinoIntervalado).not.toHaveBeenCalled();
  });
});
