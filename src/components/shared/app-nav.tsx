"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Dumbbell, Footprints, History, Home } from "lucide-react";
import { cn } from "@/lib/utils";

const destinations = [
  { href: "/inicio", label: "Início", icon: Home, routes: ["/inicio"] },
  {
    href: "/musculacao",
    label: "Treinos",
    icon: Dumbbell,
    routes: ["/musculacao", "/fichas", "/exercicios"],
  },
  { href: "/corrida", label: "Corrida", icon: Footprints, routes: ["/corrida"] },
  { href: "/historico", label: "Histórico", icon: History, routes: ["/historico"] },
  { href: "/estatisticas", label: "Evolução", icon: BarChart3, routes: ["/estatisticas"] },
];

const moduleLinks = {
  "/musculacao": [
    { href: "/musculacao", label: "Musculação" },
    { href: "/fichas", label: "Fichas" },
    { href: "/exercicios", label: "Exercícios" },
  ],
  "/corrida": [
    { href: "/corrida", label: "Minhas corridas" },
    { href: "/corrida/treinos", label: "Treinos intervalados" },
  ],
};

function isInRoute(pathname: string, route: string) {
  return pathname === route || pathname.startsWith(`${route}/`);
}

export function AppNav({ placement }: { placement: "header" | "bottom" | "module" }) {
  const pathname = usePathname();
  const bottom = placement === "bottom";
  const current = destinations.find(({ routes }) =>
    routes.some((route) => isInRoute(pathname, route)),
  );

  if (placement === "module") {
    if (current?.href !== "/musculacao" && current?.href !== "/corrida") return null;

    const links = moduleLinks[current.href];
    const active = links.findLast(({ href }) => isInRoute(pathname, href));

    return (
      <nav aria-label={`Atalhos de ${current.label.toLowerCase()}`}>
        <ul className="mx-auto flex max-w-md flex-wrap gap-1 px-5 pb-2 md:max-w-2xl">
          {links.map(({ href, label }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={href === active?.href ? "page" : undefined}
                className="inline-flex min-h-9 items-center rounded-lg px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-[current=page]:bg-muted aria-[current=page]:text-foreground"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    );
  }

  return (
    <nav
      aria-label="Navegação principal"
      className={
        bottom
          ? "fixed inset-x-0 bottom-0 z-20 border-t bg-background/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
          : "hidden md:flex"
      }
    >
      <ul className={bottom ? "mx-auto grid w-full max-w-md grid-cols-5 gap-1 px-2 py-2" : "flex gap-1"}>
        {destinations.map(({ href, label, icon: Icon }) => {
          const active = href === current?.href;

          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center justify-center rounded-lg font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                  bottom ? "min-h-12 flex-col gap-1 text-[11px]" : "gap-1.5 px-2.5 py-2 text-xs",
                  active
                    ? "bg-primary/12 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <Icon className={bottom ? "size-5" : "size-4"} aria-hidden />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
