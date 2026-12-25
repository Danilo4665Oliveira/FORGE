"use client";

import { useTransition } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { reordenarExercicioDaFicha } from "../actions";

export function ReorderItemButtons({
  planId,
  itemId,
  first,
  last,
}: {
  planId: string;
  itemId: string;
  first: boolean;
  last: boolean;
}) {
  const [pending, startTransition] = useTransition();

  function move(direction: "up" | "down") {
    startTransition(async () => {
      const result = await reordenarExercicioDaFicha(planId, itemId, direction);
      if (!result.ok) toast.error(result.message);
    });
  }

  return (
    <>
      <Button type="button" variant="ghost" size="icon-sm" aria-label="Mover para cima"
        disabled={first || pending} onClick={() => move("up")}>
        <ArrowUp className="size-4" aria-hidden />
      </Button>
      <Button type="button" variant="ghost" size="icon-sm" aria-label="Mover para baixo"
        disabled={last || pending} onClick={() => move("down")}>
        <ArrowDown className="size-4" aria-hidden />
      </Button>
    </>
  );
}
