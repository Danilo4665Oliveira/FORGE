import { render, screen, within } from "@testing-library/react";
import { usePathname } from "next/navigation";
import { describe, expect, it, vi } from "vitest";
import { AppNav } from "./app-nav";

vi.mock("next/navigation", () => ({ usePathname: vi.fn() }));

describe.each(["header", "bottom"] as const)("AppNav (%s)", (placement) => {
  it.each([
    ["/inicio", "Início", "/inicio"],
    ["/fichas", "Treinos", "/musculacao"],
    ["/exercicios/novo", "Treinos", "/musculacao"],
    ["/corrida/treinos", "Corrida", "/corrida"],
    ["/historico", "Histórico", "/historico"],
    ["/estatisticas", "Evolução", "/estatisticas"],
  ])("marca a seção de %s", (pathname, label, href) => {
    vi.mocked(usePathname).mockReturnValue(pathname);
    render(<AppNav placement={placement} />);

    const nav = within(screen.getByRole("navigation", { name: "Navegação principal" }));
    expect(nav.getAllByRole("link")).toHaveLength(5);
    expect(nav.getAllByRole("link", { current: "page" })).toEqual([
      nav.getByRole("link", { name: label }),
    ]);
    expect(nav.getByRole("link", { name: label })).toHaveAttribute("href", href);
  });

  it.each(["/configuracoes", "/corridas"])("não marca seção para %s", (pathname) => {
    vi.mocked(usePathname).mockReturnValue(pathname);
    render(<AppNav placement={placement} />);

    expect(screen.queryByRole("link", { current: "page" })).not.toBeInTheDocument();
  });
});

describe("AppNav (module)", () => {
  it.each([
    ["/musculacao", "Atalhos de treinos", "Fichas", "/fichas"],
    ["/corrida", "Atalhos de corrida", "Treinos intervalados", "/corrida/treinos"],
  ])("oferece o atalho de %s", (pathname, navigation, label, href) => {
    vi.mocked(usePathname).mockReturnValue(pathname);
    render(<AppNav placement="module" />);

    const nav = within(screen.getByRole("navigation", { name: navigation }));
    expect(nav.getByRole("link", { name: label })).toHaveAttribute("href", href);
  });

  it("marca apenas o atalho mais específico", () => {
    vi.mocked(usePathname).mockReturnValue("/corrida/treinos/novo");
    render(<AppNav placement="module" />);

    expect(screen.getByRole("link", { current: "page" })).toHaveTextContent("Treinos intervalados");
  });

  it("não oferece atalhos fora dos módulos", () => {
    vi.mocked(usePathname).mockReturnValue("/inicio");
    render(<AppNav placement="module" />);

    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
  });
});
