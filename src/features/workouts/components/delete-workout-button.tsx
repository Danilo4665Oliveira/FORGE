"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { excluirTreino } from "../actions";

export function DeleteWorkoutButton({ workoutId }: { workoutId: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      type="button"
      variant="destructive"
      size="sm"
      disabled={pending}
      onClick={() => {
        if (!confirm("Excluir este treino intervalado?")) return;
        startTransition(async () => {
          const res = await excluirTreino(workoutId);
          if (res && !res.ok) toast.error(res.message);
        });
      }}
    >
      <Trash2 className="size-4" aria-hidden />
      Excluir treino
    </Button>
  );
}
