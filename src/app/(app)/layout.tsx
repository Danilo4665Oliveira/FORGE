import Link from "next/link";
import { Settings } from "lucide-react";
import { AppLogo } from "@/components/shared/app-logo";
import { AppNav } from "@/components/shared/app-nav";
import { SignOutButton } from "@/features/auth/components/sign-out-button";

// Layout da área autenticada. O controle de acesso é feito no proxy.ts;
// este layout é a casca estática (não bloqueia na sessão).
export default function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-10 border-b bg-background/90 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-2xl items-center justify-between gap-2 px-5 py-3">
          <Link href="/inicio" aria-label="Início">
            <AppLogo className="text-xl" />
          </Link>
          <AppNav placement="header" />
          <div className="flex items-center gap-1">
            <Link
              href="/configuracoes"
              aria-label="Configurações"
              className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              <Settings className="size-4" aria-hidden />
            </Link>
            <SignOutButton />
          </div>
        </div>
        <AppNav placement="module" />
      </header>
      <main className="mx-auto w-full max-w-md flex-1 px-5 pt-6 pb-[calc(--spacing(24)+env(safe-area-inset-bottom))] md:max-w-2xl md:pb-8">
        {children}
      </main>
      <AppNav placement="bottom" />
    </div>
  );
}
