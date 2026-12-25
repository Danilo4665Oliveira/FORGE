import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { iniciarSessao } from "@/features/sessions/actions";

export function ActiveSessionBanner({ sessionId }: { sessionId: string | null }) {
  if (!sessionId) return null;

  return (
    <aside className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-primary bg-card p-3">
      <p className="text-sm font-semibold">Treino em andamento</p>
      <Link href={`/musculacao/sessao/${sessionId}`} className={buttonVariants({ size: "sm" })}>
        Continuar treino
      </Link>
    </aside>
  );
}

export function StartPlanForm({ planId, hasActiveSession, label }: {
  planId: string;
  hasActiveSession: boolean;
  label: string;
}) {
  if (hasActiveSession) return null;

  return (
    <form action={iniciarSessao}>
      <input type="hidden" name="planId" value={planId} />
      <Button type="submit" size="sm">{label}</Button>
    </form>
  );
}
