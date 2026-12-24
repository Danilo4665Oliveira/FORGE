"use client";

import { useTransition } from "react";
import { X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { removerSegmento } from "../actions";

export function RemoveSegmentButton({
  workoutId,
  segmentId,
}: {
  workoutId: string;
  segmentId: string;
}) {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      disabled={pending}
      aria-label="Remover segmento"
      onClick={() =>
        startTransition(async () => {
          const res = await removerSegmento(workoutId, segmentId);
          if (!res.ok) toast.error(res.message);
        })
      }
    >
      <X className="size-4" aria-hidden />
    </Button>
  );
}
