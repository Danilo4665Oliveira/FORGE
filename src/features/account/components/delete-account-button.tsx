"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { excluirConta } from "../actions";

export function DeleteAccountButton() {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      type="button"
      variant="destructive"
      disabled={pending}
      onClick={() => {
        if (!confirm("Excluir sua conta? Todos os seus dados serão apagados.")) return;
        if (!confirm("Esta ação é permanente e não pode ser desfeita. Confirmar?")) return;
        startTransition(async () => {
          const res = await excluirConta();
          if (res && !res.ok) toast.error(res.message);
        });
      }}
    >
      {pending ? "Excluindo…" : "Excluir minha conta"}
    </Button>
  );
}
