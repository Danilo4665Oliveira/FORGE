import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { criarFicha } from "@/features/plans/actions";
import { PlanForm } from "@/features/plans/components/plan-form";

export const metadata: Metadata = { title: "Nova ficha" };

export default function NovaFichaPage() {
  return (
    <div className="grid gap-6">
      <header className="grid gap-2">
        <Link href="/fichas" className="inline-flex items-center gap-1 text-sm text-muted-foreground">
          <ArrowLeft className="size-4" aria-hidden />
          Fichas
        </Link>
        <h1 className="text-xl font-semibold">Nova ficha</h1>
      </header>
      <PlanForm action={criarFicha} submitLabel="Criar ficha" />
    </div>
  );
}
