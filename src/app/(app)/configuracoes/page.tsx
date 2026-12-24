import { Suspense } from "react";
import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth/dal";
import { ProfileForm } from "@/features/account/components/profile-form";
import { DeleteAccountButton } from "@/features/account/components/delete-account-button";
import { SignOutButton } from "@/features/auth/components/sign-out-button";

export const metadata: Metadata = { title: "Configurações" };

export default function ConfiguracoesPage() {
  return (
    <div className="grid gap-8">
      <header>
        <h1 className="text-xl font-semibold">Configurações</h1>
      </header>
      <Suspense fallback={<p className="text-sm text-muted-foreground">Carregando…</p>}>
        <Conteudo />
      </Suspense>
    </div>
  );
}

async function Conteudo() {
  const user = await getCurrentUser();
  const nome = (user.user_metadata?.display_name as string | undefined) ?? "";

  return (
    <div className="grid gap-8">
      <section className="grid gap-3">
        <h2 className="text-sm font-medium text-muted-foreground">Perfil</h2>
        <p className="text-xs text-muted-foreground">{user.email}</p>
        <ProfileForm defaultNome={nome} />
      </section>

      <section className="grid gap-3">
        <h2 className="text-sm font-medium text-muted-foreground">Sessão</h2>
        <div>
          <SignOutButton />
        </div>
      </section>

      <section className="grid gap-3 rounded-lg border border-destructive/40 p-4">
        <h2 className="text-sm font-medium text-destructive">Zona de perigo</h2>
        <p className="text-xs text-muted-foreground">
          Excluir a conta remove permanentemente todos os seus dados (perfil, exercícios,
          fichas, treinos e corridas).
        </p>
        <div>
          <DeleteAccountButton />
        </div>
      </section>
    </div>
  );
}
