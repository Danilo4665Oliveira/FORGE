import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { toast } from "sonner";
import { useRestStore } from "@/features/timers/rest-store";
import { LogSetForm } from "./log-set-form";

vi.mock("sonner", () => ({ toast: { error: vi.fn() } }));

describe("registro de séries", () => {
  beforeEach(() => useRestStore.getState().clear());

  it("preenche a série, mantém os últimos valores e inicia o descanso prescrito", async () => {
    const user = userEvent.setup();
    const action = vi.fn(async (_prev: unknown, formData: FormData) => {
      expect(formData.get("weightKg")).toBe("12.25");
      expect(formData.get("reps")).toBe("12");
      return { ok: true as const };
    });
    render(<LogSetForm action={action} exerciseName="Supino inclinado" restSeconds={60}
      defaultWeightKg={12.25} defaultReps={10} />);

    expect(screen.getByLabelText("Carga (kg)")).toHaveValue(12.25);
    const reps = screen.getByLabelText("Reps");
    expect(reps).toHaveValue(10);
    await user.clear(reps);
    await user.type(reps, "12");
    const startedAt = Date.now();
    await user.click(screen.getByRole("button", { name: "Registrar" }));
    await waitFor(() => expect(useRestStore.getState().timer.status).toBe("running"));
    const { timer, label } = useRestStore.getState();
    expect(label).toBe("Supino inclinado");
    if (timer.status !== "running") throw new Error("Descanso não iniciado");
    expect(timer.endsAt).toBeGreaterThanOrEqual(startedAt + 60_000);
    expect(timer.endsAt).toBeLessThanOrEqual(Date.now() + 60_000);
    expect(reps).toHaveValue(12);
  });

  it("deixa campos sem padrão vazios e encerra o timer se a série não pede descanso", async () => {
    const user = userEvent.setup();
    useRestStore.getState().startRest(90);
    const action = vi.fn().mockResolvedValue({ ok: true });
    render(<LogSetForm action={action} exerciseName="Abdominal supra" restSeconds={0}
      defaultWeightKg={null} defaultReps={null} />);
    const reps = screen.getByLabelText("Reps");
    expect(reps).toHaveValue(null);
    expect(screen.getByLabelText("Carga (kg)")).toHaveValue(null);
    await user.type(reps, "10");
    await user.click(screen.getByRole("button", { name: "Registrar" }));
    await waitFor(() => expect(useRestStore.getState().timer.status).toBe("idle"));
  });

  it("mantém os dados preenchidos e não inicia descanso se o registro falhar", async () => {
    const user = userEvent.setup();
    const action = vi.fn().mockResolvedValue({ ok: false, message: "Falha ao registrar." });
    render(<LogSetForm action={action} exerciseName="Supino inclinado" restSeconds={60}
      defaultWeightKg={20} defaultReps={10} />);
    await user.click(screen.getByRole("button", { name: "Registrar" }));
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Falha ao registrar."));
    expect(useRestStore.getState().timer.status).toBe("idle");
    expect(screen.getByLabelText("Reps")).toHaveValue(10);
  });
});
