"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { aplicarModeloSemanal } from "../actions";

export function ApplyTemplateButton({ templateId }: { templateId: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      type="button"
      variant="secondary"
      size="sm"
      disabled={pending}
      onClick={() => startTransition(async () => {
        const result = await aplicarModeloSemanal(templateId);
        if (result.ok) toast.success("Modelo adicionado à sua semana.");
        else toast.error(result.message);
      })}
    >
      {pending ? "Adicionando…" : "Usar modelo"}
    </Button>
  );
}
