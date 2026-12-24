import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cache Components ficou desligado: o app é todo dinâmico e autenticado
  // (Supabase auth.getUser lê Date.now), e o recurso trazia atrito sem
  // ganho aqui. As páginas já usam <Suspense> para os dados.
  turbopack: {
    // Fixa a raiz no projeto; evita inferir um lockfile de diretórios acima.
    root: import.meta.dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
