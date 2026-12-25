import Link from "next/link";
import { AppLogo } from "@/components/shared/app-logo";

// Layout das telas de autenticação: cartão centrado, mobile-first.
export default function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <main className="flex flex-1 bg-[radial-gradient(ellipse_at_top,color-mix(in_srgb,var(--primary)_8%,transparent),transparent_55%)] px-5 py-12">
      <div className="mx-auto flex w-full max-w-sm flex-col justify-center gap-8">
        <div className="flex justify-center">
          <Link href="/" aria-label="Início" className="rounded focus-visible:outline-2 focus-visible:outline-ring">
            <AppLogo className="text-3xl" />
          </Link>
        </div>
        {children}
      </div>
    </main>
  );
}
