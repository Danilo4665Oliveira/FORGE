import type { Metadata } from "next";
import { RedefinirSenhaForm } from "@/features/auth/components/redefinir-senha-form";

export const metadata: Metadata = { title: "Redefinir senha" };

export default function RedefinirSenhaPage() {
  return (
    <div className="grid gap-6">
      <div className="grid gap-1 text-center">
        <h1 className="text-xl font-semibold">Redefinir senha</h1>
        <p className="text-sm text-muted-foreground">Defina uma nova senha para sua conta.</p>
      </div>
      <RedefinirSenhaForm />
    </div>
  );
}
