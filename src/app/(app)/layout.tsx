import Link from "next/link";
import { AppLogo } from "@/components/shared/app-logo";
import { SignOutButton } from "@/features/auth/components/sign-out-button";

// Layout da área autenticada. O controle de acesso é feito no proxy.ts;
// este layout é a casca estática (não bloqueia na sessão).
export default function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex w-full max-w-md items-center justify-between px-5 py-3">
          <Link href="/inicio" aria-label="Início">
            <AppLogo className="text-xl" />
          </Link>
          <SignOutButton />
        </div>
      </header>
      <main className="mx-auto w-full max-w-md flex-1 px-5 py-6">{children}</main>
    </div>
  );
}
