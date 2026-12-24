import { cn } from "@/lib/utils";

// Marca textual do FORGE. Placeholder até o logotipo definitivo.
// O "O" central recebe a cor de destaque (verde-limão).
export function AppLogo({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "font-mono text-2xl font-bold uppercase tracking-[0.2em] text-foreground",
        className,
      )}
      aria-label="FORGE"
    >
      F<span className="text-primary">O</span>RGE
    </span>
  );
}
