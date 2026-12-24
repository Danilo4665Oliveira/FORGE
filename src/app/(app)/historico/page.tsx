import { Suspense } from "react";
import type { Metadata } from "next";
import { listHistory } from "@/features/history/queries";
import { HistoryView } from "@/features/history/components/history-view";

export const metadata: Metadata = { title: "Histórico" };

export default function HistoricoPage() {
  return (
    <div className="grid gap-6">
      <header>
        <h1 className="text-xl font-semibold">Histórico</h1>
        <p className="text-sm text-muted-foreground">Seus treinos e corridas.</p>
      </header>
      <Suspense fallback={<p className="text-sm text-muted-foreground">Carregando…</p>}>
        <Conteudo />
      </Suspense>
    </div>
  );
}

async function Conteudo() {
  const itens = await listHistory();
  if (itens.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Nada registrado ainda. Faça um treino ou registre uma corrida.
      </p>
    );
  }
  return <HistoryView itens={itens} />;
}
