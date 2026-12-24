import type { Metadata } from "next";
import Link from "next/link";
import { CadastroForm } from "@/features/auth/components/cadastro-form";

export const metadata: Metadata = { title: "Criar conta" };

export default function CadastroPage() {
  return (
    <div className="grid gap-6">
      <div className="grid gap-1 text-center">
        <h1 className="text-xl font-semibold">Criar conta</h1>
        <p className="text-sm text-muted-foreground">Comece a registrar seus treinos.</p>
      </div>
      <CadastroForm />
      <p className="text-center text-sm text-muted-foreground">
        Já tem conta?{" "}
        <Link href="/login" className="text-primary underline underline-offset-4">
          Entrar
        </Link>
      </p>
    </div>
  );
}
