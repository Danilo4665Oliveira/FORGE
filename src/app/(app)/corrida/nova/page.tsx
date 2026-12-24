import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { RunForm } from "@/features/running/components/run-form";

export const metadata: Metadata = { title: "Nova corrida" };

export default function NovaCorridaPage() {
  return (
    <div className="grid gap-6">
      <header className="grid gap-2">
        <Link href="/corrida" className="inline-flex items-center gap-1 text-sm text-muted-foreground">
          <ArrowLeft className="size-4" aria-hidden />
          Corrida
        </Link>
        <h1 className="text-xl font-semibold">Nova corrida</h1>
      </header>
      <RunForm />
    </div>
  );
}
