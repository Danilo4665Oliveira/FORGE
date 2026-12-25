import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { criarFicha } from "@/features/plans/actions";
import { PlanForm } from "@/features/plans/components/plan-form";
import { dayOfWeekSchema } from "@/features/plans/schemas";

export const metadata: Metadata = { title: "Nova ficha" };

export default async function NovaFichaPage({
  searchParams,
}: {
  searchParams: Promise<{ dia?: string | string[] }>;
}) {
  const day = dayOfWeekSchema.safeParse((await searchParams).dia);

  return (
    <div className="grid gap-6">
      <header className="grid gap-2">
        <Link href="/fichas" className="inline-flex items-center gap-1 text-sm text-muted-foreground">
          <ArrowLeft className="size-4" aria-hidden />
          Fichas
        </Link>
        <h1 className="text-xl font-semibold">Nova ficha</h1>
      </header>
      <PlanForm
        action={criarFicha}
        defaultValues={{ dayOfWeek: day.success ? day.data : null }}
        submitLabel="Criar ficha"
      />
    </div>
  );
}
