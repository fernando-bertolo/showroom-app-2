import { readFileSync } from "node:fs";

import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { SellCarForm } from "@/components/sell/SellCarForm";
import { HomePadrao } from "@/components/templates/HomePadrao";
import { baseStorefront } from "@/components/templates/fixtures";
import { Hero } from "@/components/vehicle/Hero";
import { hexToLuminance } from "@/lib/skin";
import { ContactProvider } from "@/stores/contact";
import { FavoritesProvider } from "@/stores/favorites";

import { modelParts } from "./index";

import type { ShowroomDifferential } from "@/types/vehicle";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: () => {}, replace: () => {} }),
  usePathname: () => "/",
}));

const wrap = (node: React.ReactNode) =>
  renderToStaticMarkup(
    <ContactProvider>
      <FavoritesProvider>{node}</FavoritesProvider>
    </ContactProvider>,
  );

const text = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

describe.each(["PADRAO", "MODERNO", "PREMIUM", "CLARO", "IMPACTO"] as const)("menu: %s", (model) => {
  const { Header } = modelParts(model);
  const menu = (differentials: ShowroomDifferential[] | null | undefined) =>
    wrap(<Header storefront={{ ...baseStorefront, differentials }} />);

  it("com FINANCIAMENTO marcado, mostra o link", () => {
    expect(menu(["FINANCIAMENTO"])).toContain('href="/financiamento"');
  });

  it.each([[["GARANTIA"]], [[]], [null], [undefined]] as [ShowroomDifferential[] | null | undefined][])(
    "com %j, não mostra financiamento e mantém os outros",
    (differentials) => {
      const html = menu(differentials);
      expect(html).not.toContain("/financiamento");
      for (const href of ["/", "/estoque", "/vender", "/onde-estamos"]) {
        expect(html).toContain(`href="${href}"`);
      }
    },
  );
});

describe.each(["PADRAO", "MODERNO", "PREMIUM", "CLARO", "IMPACTO"] as const)(
  "estoque vazio: %s",
  (model) => {
    it("avisa que está sendo atualizado, sem contador zerado", () => {
      const { StockHero } = modelParts(model);
      const hero = text(wrap(<StockHero total={0} />));
      expect(hero).toMatch(/O estoque está sendo atualizado|Nenhum carro à venda/);
      expect(hero).not.toMatch(/\b0 /);
    });
  },
);

describe("textos fixos", () => {
  it("contato não promete prazo de resposta", () => {
    for (const file of ["ContactDrawer", "LeadForm"]) {
      // O drawer só renderiza o conteúdo aberto; confere o texto-fonte, sem o aviso de erro.
      const source = readFileSync(`src/components/contact/${file}.tsx`, "utf8").replaceAll(
        "Tente novamente em instantes",
        "",
      );
      for (const promise of ["em minutos", "em instantes", "em breve"]) {
        expect(source, `${file}: ${promise}`).not.toContain(promise);
      }
    }
  });

  it("topo do estoque: sem 0 e com singular", () => {
    const hero = (total: number | null) => text(wrap(<Hero total={total} />));
    expect(hero(0)).toContain("O estoque está sendo atualizado.");
    expect(hero(0)).not.toContain("0 ");
    expect(hero(1)).toContain("1 veículo disponível na nossa loja.");
    expect(hero(12)).toContain("12 veículos disponíveis na nossa loja.");
    expect(hero(null)).not.toContain("—");
  });

  it("início do Padrão sem carros: sem contador zerado", () => {
    const home = (differentials: ShowroomDifferential[], total: number) =>
      wrap(
        <HomePadrao
          storefront={{ ...baseStorefront, differentials }}
          vehicles={[]}
          total={total}
          facets={null}
        />,
      );
    expect(home([], 0)).not.toContain("data-home-strip");
    expect(text(home(["ENTREGA"], 0))).not.toContain("em estoque");
    expect(home(["ENTREGA"], 0)).toContain("data-home-strip");
    expect(text(home([], 12))).toContain("12 veículos em estoque");
    expect(text(home([], 0))).toContain("Ver o estoque");
  });
});

describe("contraste", () => {
  it("Claro: botão de contato branco sobre verde tem ao menos 4,5:1", () => {
    const css = readFileSync("src/design-system/foundations/models/claro.css", "utf8");
    for (const name of ["--claro-contact", "--claro-contact-hover"]) {
      const color = new RegExp(`${name}: (#[0-9a-f]{6});`).exec(css)![1]!;
      expect(1.05 / (hexToLuminance(color) + 0.05), name).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("passo atual usa a cor de destaque própria para texto", () => {
    expect(wrap(<SellCarForm whatsapp={null} />)).toContain("text-primary-ink");
  });
});
