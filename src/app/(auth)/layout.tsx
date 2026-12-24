import Link from "next/link";
import { AppLogo } from "@/components/shared/app-logo";

// Layout das telas de autenticação: cartão centrado, mobile-first.
export default function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-8 px-5 py-12">
      <div className="flex justify-center">
        <Link href="/" aria-label="Início">
          <AppLogo className="text-3xl" />
        </Link>
      </div>
      {children}
    </main>
  );
}
