import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { facets, homeProps, makeVehicle } from "@/components/templates/fixtures";
import { ContactProvider } from "@/stores/contact";
import { FavoritesProvider } from "@/stores/favorites";

import { premium } from ".";
import { VehicleCardPremium } from "./VehicleCard";

import type { HomeProps } from "@/components/templates/types";
import type { Storefront } from "@/types/vehicle";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: () => {}, replace: () => {} }),
  usePathname: () => "/estoque",
}));

function wrap(node: React.ReactNode) {
  return renderToStaticMarkup(
    <ContactProvider>
      <FavoritesProvider>{node}</FavoritesProvider>
    </ContactProvider>,
  );
}

const renderHome = (props: HomeProps) => wrap(premium.Home(props));

const FULL: Partial<Storefront> = {
  tradeName: "Auto Premium",
  phone: "(19) 3441-0000",
  whatsapp: "5519999990000",
  address: "Av. Brasil, 1200 - Centro, Limeira/SP",
  businessHours: "Seg a sex 8h às 18h",
  instagramUrl: "https://instagram.com/loja",
  facebookUrl: "https://facebook.com/loja",
  about: "Loja de família\nAtendimento direto do dono",
  differentials: ["ACEITA_TROCA", "FINANCIAMENTO", "GARANTIA", "LAUDO_CAUTELAR", "ENTREGA"],
  warrantyMonths: 3,
};

const PROMISES = [
  "garantid",
  "garantia",
  "vistori",
  "procedência",
  "cautelar",
  "laudo",
  "à vista",
  "24h",
  "importado",
  "blindado",
  "0,99%",
  "estrelas",
  "clientes",
  "anos de",
];

function text(html: string) {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").toLowerCase();
}

describe("modelo Premium", () => {
  it("busca 10 carros e as facetas (marcas)", () => {
    expect(premium.homeSize).toBe(10);
    expect(premium.usesFacets).toBe(true);
  });

  describe("página inicial, loja vazia", () => {
    const html = renderHome(homeProps({ total: 0, vehicles: [], facets: null }));
    const t = text(html);

    it("sem promessas nem seções condicionais", () => {
      for (const p of PROMISES) expect(t, `contém "${p}"`).not.toContain(p);
      for (const id of ['id="a-loja"', 'id="delivery"', 'id="veiculos"']) {
        expect(html).not.toContain(id);
      }
      for (const s of ["financiamento", "entrega", "delivery", "instagram", "novidades"]) {
        expect(t).not.toContain(s);
      }
    });

    it("sem colchetes nem undefined, e com CTA de contato", () => {
      expect(t).not.toContain("[");
      expect(t).not.toContain("undefined");
      expect(t).not.toContain("null");
      expect(t).toContain("estoque está sendo atualizado");
      expect(t).toContain("falar com a loja");
    });
  });

  it("diferenciais aparecem mesmo sem o texto Sobre a loja", () => {
    const t = text(
      renderHome(
        homeProps({ storefront: { differentials: ["GARANTIA", "LAUDO_CAUTELAR"], warrantyMonths: 3 } }),
      ),
    );
    expect(t).toContain("diferenciais");
    expect(t).toContain("garantia de 3 meses");
    expect(t).toContain("laudo cautelar");
    expect(t).not.toContain("sobre a loja");
  });

  describe("página inicial, loja completa", () => {
    const vehicles = Array.from({ length: 10 }, (_, i) => makeVehicle(i + 1, `https://img/${i + 1}.jpg`));
    const html = renderHome(homeProps({ storefront: FULL, total: 14, vehicles, facets }));
    const t = text(html);

    it("mostra A loja (com o texto) e Delivery", () => {
      expect(html).toContain('id="a-loja"');
      expect(html).toContain("Loja de família");
      expect(html).toContain("Atendimento direto do dono");
      expect(html).toContain('id="delivery"');
      expect(t).toContain("combine a entrega do carro com a loja");
    });

    it("garantia com os meses da loja, a partir dos diferenciais", () => {
      expect(html).toContain("Garantia de 3 meses");
    });

    it("chips e select de marca vêm das facetas e levam ao estoque", () => {
      expect(html).toContain('href="/estoque?brand=Fiat"');
      expect(html).toContain('href="/estoque?brand=Honda"');
      expect(html).toContain('<option value="Honda">Honda</option>');
      for (const s of ["blindados", "importados", "suv", "até r$"]) expect(t).not.toContain(s);
    });

    it("o primeiro carro é o destaque: foto do topo sem banner e selo", () => {
      const hero = html.slice(html.indexOf("data-premium-hero"), html.indexOf("</section>"));
      expect(hero).toContain('src="https://img/1.jpg"');
      expect(hero).toContain('href="/veiculo/id-1"');
      expect(t).toContain("destaque");
    });

    it("com banner, o topo usa o banner", () => {
      const withBanner = renderHome(
        homeProps({ storefront: { ...FULL, bannerUrl: "https://img/banner.jpg" }, total: 14, vehicles, facets }),
      );
      const hero = withBanner.slice(withBanner.indexOf("data-premium-hero"), withBanner.indexOf("</section>"));
      expect(hero).toContain('src="https://img/banner.jpg"');
      expect(hero).not.toContain("data-premium-featured");
    });

    it("destaques com 4 carros e os demais em Nossos veículos, total real", () => {
      expect(t).toContain("destaques");
      expect(html.match(/data-variant="premium"/g)).toHaveLength(10);
      expect(t).toContain("ver todos os 14 veículos");
      expect(t).not.toContain("[");
      expect(t).not.toContain("undefined");
    });

    it("sem facetas some a busca por marca", () => {
      const noFacets = renderHome(homeProps({ storefront: FULL, total: 14, vehicles, facets: null }));
      expect(noFacets).not.toContain('name="brand"');
      expect(noFacets).not.toContain("/estoque?brand=");
    });
  });

  describe("cabeçalho", () => {
    it("navegação, favoritos, telefone e ativo pela rota", () => {
      const html = wrap(premium.Header({ storefront: { ...homeProps().storefront, ...FULL } }));
      for (const href of ["/", "/estoque", "/financiamento", "/vender", "/onde-estamos", "/favoritos"]) {
        expect(html).toContain(`href="${href}"`);
      }
      expect(html).toContain('href="tel:');
      expect(html).toContain("Falar com a loja");
      expect(html).toMatch(/aria-current="page"[^>]*href="\/estoque"|href="\/estoque"[^>]*aria-current="page"/);
    });

    it("sem telefone não mostra telefone", () => {
      const html = wrap(premium.Header({ storefront: homeProps().storefront }));
      expect(html).not.toContain('href="tel:');
      expect(html).toContain("Loja Teste");
    });
  });

  describe("rodapé", () => {
    it("Revintz só com planWatermark", () => {
      const sem = wrap(premium.Footer({ storefront: homeProps().storefront }));
      const com = wrap(premium.Footer({ storefront: { ...homeProps().storefront, planWatermark: true } }));
      expect(sem).not.toContain("Revintz");
      expect(com).toContain("Revintz");
    });

    it("loja vazia: só os links e o copyright", () => {
      const html = wrap(premium.Footer({ storefront: homeProps().storefront }));
      const t = text(html);
      for (const s of ["whatsapp", "instagram", "facebook", "endereço", "contato"]) {
        expect(t).not.toContain(s);
      }
      for (const href of ["/estoque", "/favoritos", "/onde-estamos", "/vender"]) {
        expect(html).toContain(`href="${href}"`);
      }
      expect(t).toContain(`© ${new Date().getFullYear()} loja teste`);
      for (const p of PROMISES) expect(t).not.toContain(p);
    });

    it("loja completa: contatos preenchidos", () => {
      const html = wrap(premium.Footer({ storefront: { ...homeProps().storefront, ...FULL } }));
      expect(html).toContain("(19) 3441-0000");
      expect(html).toContain("https://wa.me/");
      expect(html).toContain("https://instagram.com/loja");
      expect(html).toContain("https://facebook.com/loja");
      expect(html).toContain("Av. Brasil, 1200");
      expect(html).toContain("Seg a sex 8h às 18h");
    });
  });

  describe("topo do estoque", () => {
    it("total real e sem número quando não há", () => {
      expect(text(wrap(premium.StockHero({ total: 14 })))).toContain("14 veículos disponíveis");
      expect(text(wrap(premium.StockHero({ total: 1 })))).toContain("1 veículo disponível");
      expect(text(wrap(premium.StockHero({ total: null })))).not.toContain("disponív");
    });
  });

  describe("card", () => {
    it("data-variant, link para a ficha, favorito, dados e preço", () => {
      const v = {
        ...makeVehicle(7, "https://img/7.jpg"),
        versionName: "1.3 Drive",
        fuelType: "FLEX",
        color: "WHITE",
      };
      const html = wrap(<VehicleCardPremium vehicle={v} />);
      expect(html).toContain('data-variant="premium"');
      expect(html).toContain('href="/veiculo/id-7"');
      expect(html).toContain('aria-label="Carro 7"');
      expect(html).toContain('aria-label="Favoritar"');
      expect(html).toContain('src="https://img/7.jpg"');
      expect(html).toContain("1.3 Drive");
      expect(html).toContain("2020/2021");
      expect(html).toContain("30.000");
      expect(html).toContain("55.000");
      expect(html).toContain("Flex");
    });

    it("sem foto, combustível nem versão não deixa buracos", () => {
      const html = wrap(<VehicleCardPremium vehicle={makeVehicle(2)} />);
      const t = text(html);
      expect(html).not.toContain("<img");
      expect(t).not.toContain("combustível");
      expect(t).not.toContain("undefined");
      expect(t).not.toContain("null");
    });
  });
});
