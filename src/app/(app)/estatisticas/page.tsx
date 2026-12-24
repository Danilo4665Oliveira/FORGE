import { Suspense } from "react";
import type { Metadata } from "next";
import { getStats } from "@/features/stats/queries";
import { StatsCharts } from "@/features/stats/components/stats-charts";

export const metadata: Metadata = { title: "Estatísticas" };

export default function EstatisticasPage() {
  return (
    <div className="grid gap-6">
      <header>
        <h1 className="text-xl font-semibold">Estatísticas</h1>
        <p className="text-sm text-muted-foreground">Sua evolução por mês.</p>
      </header>
      <Suspense fallback={<p className="text-sm text-muted-foreground">Carregando…</p>}>
        <Conteudo />
      </Suspense>
    </div>
  );
}

async function Conteudo() {
  const stats = await getStats();
  return <StatsCharts stats={stats} />;
}
