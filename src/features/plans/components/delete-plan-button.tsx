"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { excluirFicha } from "../actions";

export function DeletePlanButton({ planId }: { planId: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      type="button"
      variant="destructive"
      size="sm"
      disabled={pending}
      onClick={() => {
        if (!confirm("Excluir esta ficha? Os exercícios dela também serão removidos.")) return;
        startTransition(async () => {
          const res = await excluirFicha(planId);
          if (res && !res.ok) toast.error(res.message);
        });
      }}
    >
      <Trash2 className="size-4" aria-hidden />
      Excluir ficha
    </Button>
  );
}
