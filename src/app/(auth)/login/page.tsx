import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/features/auth/components/login-form";

export const metadata: Metadata = { title: "Entrar" };

export default function LoginPage() {
  return (
    <div className="grid gap-6">
      <div className="grid gap-1 text-center">
        <h1 className="text-xl font-semibold">Entrar</h1>
        <p className="text-sm text-muted-foreground">Acesse sua conta FORGE.</p>
      </div>
      <Suspense>
        <LoginForm />
      </Suspense>
      <div className="grid gap-2 text-center text-sm text-muted-foreground">
        <Link href="/recuperar-senha" className="underline underline-offset-4">
          Esqueci minha senha
        </Link>
        <p>
          Não tem conta?{" "}
          <Link href="/cadastro" className="text-primary underline underline-offset-4">
            Criar conta
          </Link>
        </p>
      </div>
    </div>
  );
}
