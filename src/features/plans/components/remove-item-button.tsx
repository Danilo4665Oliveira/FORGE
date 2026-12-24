"use client";

import { useTransition } from "react";
import { X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { removerExercicioDaFicha } from "../actions";

export function RemoveItemButton({ planId, itemId }: { planId: string; itemId: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      disabled={pending}
      aria-label="Remover exercício da ficha"
      onClick={() =>
        startTransition(async () => {
          const res = await removerExercicioDaFicha(planId, itemId);
          if (!res.ok) toast.error(res.message);
        })
      }
    >
      <X className="size-4" aria-hidden />
    </Button>
  );
}
