import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { baseStorefront, facets, homeProps, makeVehicle } from "@/components/templates/fixtures";
import { ContactProvider } from "@/stores/contact";
import { FavoritesProvider } from "@/stores/favorites";

import { claro } from "./index";

import type { HomeProps } from "@/components/templates/types";
import type { Storefront } from "@/types/vehicle";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: () => {}, replace: () => {} }),
  usePathname: () => "/estoque",
}));

const { Header, Footer, Home, StockHero } = claro;

function wrap(node: React.ReactNode) {
  return renderToStaticMarkup(
    <ContactProvider>
      <FavoritesProvider>{node}</FavoritesProvider>
    </ContactProvider>,
  );
}

/** Só o texto visível (as classes do Tailwind têm colchetes). */
function text(html: string) {
  return html.replace(/<[^>]+>/g, " ");
}

const PROMISES = [
  "garantid",
  "garantia",
  "vistori",
  "procedência",
  "cautelar",
  "laudo",
  "à vista",
  "24h",
  "melhores condições",
  "sem compromisso",
  "parcela",
  "0,99",
  "entrega",
  "documentação",
];

const full: Partial<Storefront> = {
  tradeName: "Auto Teste",
  phone: "(19) 3441-0000",
  whatsapp: "19999990000",
  address: "Av. Brasil, 1200",
  businessHours: "Seg a sex 8h às 18h",
  instagramUrl: "https://instagram.com/autoteste",
  facebookUrl: "https://facebook.com/autoteste",
  about: "Loja de família",
  differentials: ["FINANCIAMENTO", "GARANTIA", "ENTREGA", "LAUDO_CAUTELAR"],
  warrantyMonths: 3,
  planWatermark: true,
};

function renderHome(props: HomeProps) {
  return wrap(<Home {...props} />);
}

describe("modelo Claro", () => {
  it("peças e tamanhos da página inicial", () => {
    expect(claro.homeSize).toBe(8);
    expect(claro.usesFacets).toBe(true);
  });

  describe("página inicial", () => {
    it("loja vazia: sem promessas, sem seções condicionais, sem colchetes nem undefined", () => {
      const html = renderHome(homeProps({ total: 0, vehicles: [], facets: null }));
      const visible = text(html);
      const lower = visible.toLowerCase();
      for (const p of PROMISES) expect(lower, `contém "${p}"`).not.toContain(p);
      for (const s of ["Financiar", "Financie", "Sobre a loja", "Diferenciais", "Instagram"]) {
        expect(visible).not.toContain(s);
      }
      for (const s of ["mais-procurados", "ofertas", "marcas", "financiamento", "sobre"]) {
        expect(html).not.toContain(`data-section="${s}"`);
      }
      expect(visible).not.toContain("[");
      expect(visible).not.toContain("undefined");
      expect(visible).not.toContain("NaN");
      // Sem carros: mensagem curta + contato, e vender continua.
      expect(visible).toContain("O estoque está sendo atualizado");
      expect(visible).toContain("Falar com a loja");
      expect(html).toContain('href="/vender"');
      expect(visible).toContain("Encontre o seu próximo carro aqui.");
      // Sem carros, os passos de compra não fazem sentido.
      expect(visible).not.toContain("Comprar aqui é simples");
    });

    it("loja completa: total no título, marcas das facets, seções condicionais", () => {
      const vehicles = Array.from({ length: 8 }, (_, i) => makeVehicle(i + 1));
      const html = renderHome(homeProps({ storefront: full, total: 14, vehicles, facets }));
      const visible = text(html);
      expect(visible).toContain("Encontre o seu carro entre 14 veículos em estoque.");
      expect(visible).toContain("Ver todos os 14 carros");

      // Busque por marca e selects vêm das facets.
      expect(html).toContain('href="/estoque?brand=Fiat"');
      expect(html).toContain('href="/estoque?brand=Honda"');
      expect(html).toContain('<option value="Honda">Honda</option>');
      expect(html).toContain('<option value="2018">2018</option>');
      expect(html).toContain('action="/estoque"');

      // Financiamento: aba e cartão só com o diferencial.
      expect(visible).toContain("Financiar");
      expect(html).toContain('data-section="financiamento"');
      expect(html).toContain('href="/financiamento"');

      // Sobre e diferenciais marcados.
      expect(visible).toContain("Sobre a loja");
      expect(visible).toContain("Loja de família");
      expect(visible).toContain("Garantia de 3 meses");
      expect(visible).toContain("Entrega");
      expect(visible).toContain("Laudo cautelar");

      // Primeiros carros em "Destaques", o resto em "Mais carros no estoque".
      const most = html.slice(html.indexOf('data-section="mais-procurados"'), html.indexOf('data-section="ofertas"'));
      const offers = html.slice(html.indexOf('data-section="ofertas"'));
      expect(most).toContain('href="/veiculo/id-1"');
      expect(most).toContain('href="/veiculo/id-4"');
      expect(most).not.toContain('href="/veiculo/id-5"');
      expect(offers).toContain('href="/veiculo/id-5"');
      expect(offers).toContain('href="/veiculo/id-8"');
      // Sem preço riscado nem parcela.
      expect(offers).not.toContain("line-through");
      expect(text(offers).toLowerCase()).not.toContain("parcela");
      expect(visible).not.toContain("undefined");
    });

    it("sem FINANCIAMENTO não há aba nem cartão de financiamento", () => {
      const html = renderHome(
        homeProps({ storefront: { differentials: ["ENTREGA"] }, vehicles: [makeVehicle(1)], facets }),
      );
      expect(text(html)).not.toContain("Financiar");
      expect(html).not.toContain('data-section="financiamento"');
      expect(text(html)).toContain("Diferenciais da loja");
    });

    it("sem facets: sem Busque por marca e sem selects, com botão para o estoque", () => {
      const html = renderHome(homeProps({ total: 3, vehicles: [makeVehicle(1)], facets: null }));
      expect(html).not.toContain('data-section="marcas"');
      expect(html).not.toContain("<select");
      expect(text(html)).toContain("Ver estoque");
      // Poucos carros: sem "Mais carros", link "ver todos" vai para "Destaques".
      expect(html).not.toContain('data-section="ofertas"');
      expect(text(html)).toContain("Ver todos os 3 carros");
    });
  });

  describe("cabeçalho", () => {
    it("logo/nome, navegação com ativo, favoritos, telefone e contato", () => {
      const html = wrap(<Header storefront={{ ...baseStorefront, ...full }} />);
      for (const href of ["/", "/estoque", "/financiamento", "/vender", "/onde-estamos", "/favoritos"]) {
        expect(html).toContain(`href="${href}"`);
      }
      expect(html).toMatch(/aria-current="page"[^>]*href="\/estoque"|href="\/estoque"[^>]*aria-current="page"/);
      expect(html).toContain("Auto Teste");
      expect(html).toContain('href="tel:+551934410000"');
      expect(html).toContain("Falar com a loja");
    });

    it("usa a logo quando houver e esconde o telefone sem dado", () => {
      const html = wrap(
        <Header storefront={{ ...baseStorefront, logoUrl: "https://x/logo.png" }} />,
      );
      expect(html).toContain('src="https://x/logo.png"');
      expect(html).not.toContain("tel:");
    });
  });

  describe("rodapé", () => {
    it('"Revintz" só com planWatermark', () => {
      expect(renderToStaticMarkup(<Footer storefront={baseStorefront} />)).not.toContain("Revintz");
      expect(
        renderToStaticMarkup(<Footer storefront={{ ...baseStorefront, planWatermark: true }} />),
      ).toContain("Revintz");
    });

    it("contatos só os preenchidos; links fixos sempre", () => {
      const empty = text(renderToStaticMarkup(<Footer storefront={baseStorefront} />));
      for (const s of ["WhatsApp", "Instagram", "Facebook", "Endereço", "Fale com a gente", "undefined"]) {
        expect(empty).not.toContain(s);
      }
      for (const s of ["Estoque", "Favoritos", "Onde estamos", "Venda seu carro"]) {
        expect(empty).toContain(s);
      }
      const html = renderToStaticMarkup(<Footer storefront={{ ...baseStorefront, ...full }} />);
      for (const s of ["WhatsApp", "Instagram", "Facebook", "(19) 3441-0000", "Seg a sex 8h às 18h"]) {
        expect(html).toContain(s);
      }
      expect(html).toContain(`© ${new Date().getFullYear()} Auto Teste`);
    });
  });

  describe("card", () => {
    it("data-variant, link para a ficha, favorito, preço e dados", () => {
      const v = { ...makeVehicle(7), versionName: "1.3 Drive", fuelType: "FLEX" } as ReturnType<
        typeof makeVehicle
      >;
      const html = wrap(<Home {...homeProps({ vehicles: [v], total: 1 })} />);
      const card = html.slice(html.indexOf("<article"), html.indexOf("</article>"));
      expect(card).toContain('data-variant="claro"');
      expect(card).toContain('href="/veiculo/id-7"');
      expect(card).toContain('aria-label="Carro 7"');
      expect(card).toContain('aria-label="Favoritar"');
      expect(card).toContain("Fiat Modelo7");
      expect(card).toContain("1.3 Drive");
      expect(card).toContain("2020/2021");
      expect(card).toContain("30.000");
      expect(card).toContain("55.000");
      expect(card).toContain("Flex");
    });
  });

  it("topo do estoque mostra o total sem inventar promessas", () => {
    expect(renderToStaticMarkup(<StockHero total={14} />)).toContain("14 veículos disponíveis");
    expect(renderToStaticMarkup(<StockHero total={1} />)).toContain("1 veículo disponível");
    const none = text(renderToStaticMarkup(<StockHero total={null} />));
    expect(none).not.toContain("null");
    expect(none).not.toContain("undefined");
  });
});
