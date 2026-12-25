"use client";

import { useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Play } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { totalDurationSeconds } from "@/features/timers/interval";
import { formatDuration } from "@/lib/units";
import { criarTreinoIntervalado } from "../actions";
import { buildIntervalSegments, INTERVAL_PRESETS } from "../builder";
import { quickIntervalSchema, type QuickIntervalInput, type QuickIntervalValues } from "../schemas";

const phases = [
  ["Correr", "workMinutes", "workSeconds"],
  ["Andar", "restMinutes", "restSeconds"],
  ["Aquecimento (opcional)", "warmupMinutes", "warmupSeconds"],
  ["Desaquecimento (opcional)", "cooldownMinutes", "cooldownSeconds"],
] as const;

function presetValues(preset: (typeof INTERVAL_PRESETS)[number]): QuickIntervalValues {
  return {
    nome: preset.name,
    targetDistanceKm: String(preset.targetDistanceKm),
    workMinutes: String(Math.floor(preset.workSeconds / 60)),
    workSeconds: String(preset.workSeconds % 60),
    restMinutes: String(Math.floor(preset.restSeconds / 60)),
    restSeconds: String(preset.restSeconds % 60),
    repetitions: String(preset.repetitions),
    warmupMinutes: "",
    warmupSeconds: "",
    cooldownMinutes: "",
    cooldownSeconds: "",
    intent: "executar",
  };
}

export function QuickIntervalBuilder() {
  const [pending, startTransition] = useTransition();
  const { register, control, reset, getValues, handleSubmit, formState: { errors } } =
    useForm<QuickIntervalValues, unknown, QuickIntervalInput>({
      resolver: zodResolver(quickIntervalSchema),
      defaultValues: presetValues(INTERVAL_PRESETS[0]),
    });
  const values = useWatch({ control });
  const parsed = quickIntervalSchema.safeParse(values);
  const segments = parsed.success ? buildIntervalSegments(parsed.data) : [];
  const duration = totalDurationSeconds(segments.map((s) => ({ durationSeconds: s.duration_seconds })));

  return (
    <section className="grid gap-5">
      <div className="grid gap-2">
        <h2 className="font-semibold">Escolha um treino pronto</h2>
        <div className="grid gap-2 sm:grid-cols-2">
          {INTERVAL_PRESETS.map((preset) => (
            <Button
              key={preset.name}
              type="button"
              variant="outline"
              className="h-auto justify-start py-3 text-left whitespace-normal"
              onClick={() => reset(presetValues(preset))}
              disabled={pending}
            >
              {preset.name}
            </Button>
          ))}
        </div>
      </div>
      <form
        className="grid gap-4 rounded-xl border bg-card p-4"
        noValidate
        onSubmit={handleSubmit((_, event) => {
          const submitter = (event?.nativeEvent as SubmitEvent | undefined)?.submitter;
          const fd = new FormData();
          for (const [key, value] of Object.entries(getValues())) fd.set(key, String(value));
          fd.set("intent", submitter?.getAttribute("value") ?? "executar");
          startTransition(async () => {
            const result = await criarTreinoIntervalado(null, fd);
            if (result && !result.ok) toast.error(result.message);
          });
        })}
      >
        <h2 className="font-semibold">Personalize seus intervalos</h2>
        <div className="grid gap-2">
          <Label htmlFor="interval-name">Nome do treino</Label>
          <Input id="interval-name" {...register("nome")} />
          {errors.nome && <p className="text-sm text-destructive">{errors.nome.message}</p>}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="grid content-start gap-2">
            <Label htmlFor="interval-distance">Meta em km (opcional)</Label>
            <Input id="interval-distance" type="number" inputMode="decimal" min="0.001" max="100" step="any" {...register("targetDistanceKm")} />
            {errors.targetDistanceKm && <p className="text-sm text-destructive">{errors.targetDistanceKm.message}</p>}
          </div>
          <div className="grid content-start gap-2">
            <Label htmlFor="interval-repetitions">Repetições</Label>
            <Input id="interval-repetitions" type="number" inputMode="numeric" min="1" max="100" {...register("repetitions")} />
            {errors.repetitions && <p className="text-sm text-destructive">{errors.repetitions.message}</p>}
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {phases.map(([label, minutes, seconds]) => (
            <fieldset key={minutes} className="grid min-w-0 gap-2">
              <legend className="mb-2 text-sm font-medium">{label}</legend>
              <div className="grid grid-cols-2 gap-2">
                <div className="grid gap-2">
                  <Label htmlFor={minutes}>Minutos</Label>
                  <Input id={minutes} type="number" inputMode="numeric" min="0" max="180" placeholder="0" {...register(minutes)} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor={seconds}>Segundos</Label>
                  <Input id={seconds} type="number" inputMode="numeric" min="0" max="59" placeholder="0" {...register(seconds)} />
                </div>
              </div>
              {(errors[minutes] || errors[seconds]) && (
                <p className="text-sm text-destructive">{errors[minutes]?.message ?? errors[seconds]?.message}</p>
              )}
            </fieldset>
          ))}
        </div>
        <p className="rounded-lg bg-muted px-3 py-2 text-sm" aria-live="polite">
          {segments.length > 0
            ? `${segments.length} segmentos · ${formatDuration(duration)} previstos`
            : "Preencha os campos para ver a duração do treino."}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button type="submit" value="executar" disabled={pending}>
            <Play aria-hidden /> Iniciar treino agora
          </Button>
          <Button type="submit" variant="outline" value="editar" disabled={pending}>Salvar e editar</Button>
        </div>
      </form>
    </section>
  );
}
