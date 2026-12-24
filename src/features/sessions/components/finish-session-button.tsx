"use client";

import { useTransition } from "react";
import { CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useRestStore } from "@/features/timers/rest-store";
import { finalizarSessao } from "../actions";

export function FinishSessionButton({ sessionId }: { sessionId: string }) {
  const [pending, startTransition] = useTransition();
  const clear = useRestStore((s) => s.clear);
  return (
    <Button
      type="button"
      className="w-full"
      disabled={pending}
      onClick={() => {
        if (!confirm("Finalizar este treino?")) return;
        startTransition(async () => {
          const res = await finalizarSessao(sessionId);
          if (res && !res.ok) toast.error(res.message);
          else clear();
        });
      }}
    >
      <CheckCircle2 className="size-4" aria-hidden />
      {pending ? "Finalizando…" : "Finalizar treino"}
    </Button>
  );
}
