"use client";

import { useTransition } from "react";
import { Archive } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { arquivarExercicio } from "../actions";

export function ArchiveExerciseButton({ id }: { id: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      disabled={pending}
      aria-label="Arquivar exercício"
      onClick={() =>
        startTransition(async () => {
          const res = await arquivarExercicio(id);
          if (!res.ok) toast.error(res.message);
          else toast.success("Exercício arquivado.");
        })
      }
    >
      <Archive className="size-4" aria-hidden />
    </Button>
  );
}
