"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { excluirCorrida } from "../actions";

export function DeleteRunButton({ id }: { id: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      disabled={pending}
      aria-label="Excluir corrida"
      onClick={() => {
        if (!confirm("Excluir esta corrida?")) return;
        startTransition(async () => {
          const res = await excluirCorrida(id);
          if (!res.ok) toast.error(res.message);
        });
      }}
    >
      <Trash2 className="size-4" aria-hidden />
    </Button>
  );
}
