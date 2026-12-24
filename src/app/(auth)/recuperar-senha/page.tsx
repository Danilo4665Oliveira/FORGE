import type { Metadata } from "next";
import Link from "next/link";
import { RecuperarSenhaForm } from "@/features/auth/components/recuperar-senha-form";

export const metadata: Metadata = { title: "Recuperar senha" };

export default function RecuperarSenhaPage() {
  return (
    <div className="grid gap-6">
      <div className="grid gap-1 text-center">
        <h1 className="text-xl font-semibold">Recuperar senha</h1>
        <p className="text-sm text-muted-foreground">
          Informe seu e-mail para receber as instruções.
        </p>
      </div>
      <RecuperarSenhaForm />
      <p className="text-center text-sm text-muted-foreground">
        <Link href="/login" className="underline underline-offset-4">
          Voltar para o login
        </Link>
      </p>
    </div>
  );
}
