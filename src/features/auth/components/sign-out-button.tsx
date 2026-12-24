"use client";

import { useTransition } from "react";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { sair } from "../actions";

export function SignOutButton() {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      disabled={pending}
      onClick={() => startTransition(() => sair())}
      aria-label="Sair"
    >
      <LogOut className="size-4" aria-hidden />
      <span className="sr-only sm:not-sr-only">Sair</span>
    </Button>
  );
}
