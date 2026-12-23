import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { baseStorefront, facets, homeProps, makeVehicle } from "@/components/templates/fixtures";
import { ContactProvider } from "@/stores/contact";
import { FavoritesProvider } from "@/stores/favorites";

import { moderno } from ".";
import { VehicleCardModerno } from "./VehicleCard";

import type { HomeProps } from "@/components/templates/types";
import type { Storefront } from "@/types/vehicle";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: () => {}, replace: () => {} }),
  usePathname: () => "/estoque",
}));

const { Header, Footer, Home, StockHero } = moderno;

function wrap(node: React.ReactNode) {
  return renderToStaticMarkup(
    <ContactProvider>
      <FavoritesProvider>{node}</FavoritesProvider>
    </ContactProvider>,
  );
}

const renderHome = (props: HomeProps) => wrap(<Home {...props} />);

/** Só o texto visível (as classes do Tailwind têm colchetes). */
const visibleText = (html: string) => html.replace(/<[^>]*>/g, " ");

const full: Partial<Storefront> = {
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

/** Textos que só podem aparecer quando a loja preencheu o dado. */
const PROMISES = [
  "garantia",
  "garantid",
  "laudo",
  "cautelar",
  "vistori",
  "procedência",
  "entrega",
  "financiamento",
  "simul",
  "troca",
  "sobre a loja",
  "visite a loja",
  "instagram",
  "facebook",
  "whatsapp",
  "à vista",
  "0,99",
  "estrelas",
  "anos de",
  "clientes",
  "categoria",
  "suv",
  "automático",
  "câmbio",
];

describe("modelo Moderno", () => {
  it("usa 6 carros e as facetas na página inicial", () => {
    expect(moderno.homeSize).toBe(6);
    expect(moderno.usesFacets).toBe(true);
  });

  describe("página inicial", () => {
    it("loja vazia: sem promessas, sem seções condicionais, sem colchetes nem undefined", () => {
      const html = renderHome(homeProps({ total: 0 }));
      const text = html.toLowerCase();
      for (const p of PROMISES) expect(text, `contém "${p}"`).not.toContain(p);
      expect(visibleText(html)).not.toContain("[");
      expect(html).not.toContain("undefined");
      expect(html).not.toContain("null");
      expect(html).not.toContain('id="financiamento"');
      expect(html).not.toContain('id="loja"');
      expect(html).not.toContain("Buscar veículo");
      expect(html).not.toContain("data-destaque");
      // Sem carros: mensagem curta e contato.
      expect(html).toContain("O estoque está sendo atualizado");
      expect(html).toContain("Falar com a loja");
      // Venda do carro sempre aparece.
      expect(html).toContain('href="/vender"');
    });

    it("facetas vazias: sem formulário de busca", () => {
      const html = renderHome(homeProps({ facets: { brands: [], years: [] } }));
      expect(html).not.toContain("Buscar veículo");
    });

    it("loja completa: seções condicionais aparecem", () => {
      const html = renderHome(
        homeProps({
          storefront: full,
          vehicles: [1, 2, 3].map((n) => makeVehicle(n, `https://x/${n}.jpg`)),
          facets,
        }),
      );
      expect(html).toContain('id="financiamento"');
      expect(html).toContain("Simule a parcela");
      expect(html).toContain('href="/financiamento"');
      expect(html).toContain("Garantia de 3 meses");
      expect(html).toContain("Laudo cautelar");
      expect(html).toContain("Entrega");
      expect(html).toContain("Venda ou troca");
      expect(html).toContain("Sobre a loja");
      expect(html).toContain("Loja de família");
      expect(html).toContain("Atendimento direto do dono");
      expect(html).toContain("Visite a loja");
      expect(html).toContain("Av. Brasil, 1200");
      expect(html).toContain("Seg a sex 8h às 18h");
      expect(html).toContain('href="tel:+551934410000"');
      expect(html).toContain("Carros à venda em Limeira");
      expect(visibleText(html)).not.toContain("[");
      expect(html).not.toContain("undefined");
    });

    it("marcas, modelos e anos da busca vêm das facetas", () => {
      const html = renderHome(homeProps({ facets }));
      expect(html).toContain('action="/estoque"');
      expect(html).toContain('name="brand"');
      for (const v of ["Fiat", "Honda", "Argo", "Uno", "Civic", "2022", "2018"]) {
        expect(html).toContain(`<option value="${v}">`);
      }
      expect(html).not.toContain("Toyota");
      // Sem busca de texto nem preço: o /estoque não filtra por isso.
      expect(html).not.toContain('type="text"');
      expect(html.toLowerCase()).not.toContain("preço até");
    });

    it("sem anos nas facetas, o select de ano some", () => {
      const html = renderHome(homeProps({ facets: { ...facets, years: [] } }));
      expect(html).toContain('name="brand"');
      expect(html).not.toContain('name="minYear"');
    });

    it("sem banner, o primeiro carro é o destaque do hero", () => {
      const vehicles = [makeVehicle(7, "https://x/7.jpg"), makeVehicle(8)];
      const html = renderHome(homeProps({ vehicles, total: 2 }));
      expect(html).toContain('data-destaque="id-7"');
      expect(html.indexOf('data-destaque="id-7"')).toBeLessThan(html.indexOf('data-variant="moderno"'));
      expect(html.match(/data-variant="moderno"/g)).toHaveLength(2);
    });

    it("com banner, a foto do hero é o banner", () => {
      const html = renderHome(
        homeProps({ storefront: { bannerUrl: "https://x/banner.jpg" }, vehicles: [makeVehicle(1)] }),
      );
      expect(html).toContain('src="https://x/banner.jpg"');
      expect(html).not.toContain("data-destaque");
    });

    it("sem FINANCIAMENTO não há seção de financiamento, mesmo com outros diferenciais", () => {
      const html = renderHome(homeProps({ storefront: { differentials: ["ENTREGA"] } }));
      expect(html).not.toContain('id="financiamento"');
      expect(html).not.toContain("Simule");
      expect(html).toContain("Entrega");
      expect(html.toLowerCase()).not.toContain("garantia");
    });

    it("total vem dos dados", () => {
      const html = renderHome(homeProps({ total: 14, vehicles: [makeVehicle(1)] }));
      expect(html).toContain("Ver os 14 carros");
      expect(html).toContain("14 veículos no estoque");
    });
  });

  describe("cabeçalho", () => {
    it("tem a navegação, favoritos, contato e marca a página ativa", () => {
      const html = wrap(
        <Header
          storefront={{
            ...baseStorefront,
            phone: "(19) 3441-0000",
            differentials: ["FINANCIAMENTO"],
          }}
        />,
      );
      for (const href of ["/", "/estoque", "/financiamento", "/vender", "/onde-estamos", "/favoritos"]) {
        expect(html).toContain(`href="${href}"`);
      }
      expect(html).toContain("Falar com a loja");
      expect(html).toContain('href="tel:+551934410000"');
      expect(html).toMatch(/aria-current="page"[^>]*href="\/estoque"|href="\/estoque"[^>]*aria-current="page"/);
      expect(html).toContain("Loja Teste");
    });

    it("usa o logo quando houver", () => {
      const html = wrap(<Header storefront={{ ...baseStorefront, logoUrl: "https://x/logo.png" }} />);
      expect(html).toContain('src="https://x/logo.png"');
      expect(html).toContain('alt="Loja Teste"');
    });
  });

  describe("rodapé", () => {
    it("Revintz só com planWatermark", () => {
      expect(wrap(<Footer storefront={baseStorefront} />)).not.toContain("Revintz");
      expect(wrap(<Footer storefront={{ ...baseStorefront, planWatermark: true }} />)).toContain(
        "Revintz",
      );
    });

    it("loja vazia: links fixos, sem contatos e sem promessas", () => {
      const html = wrap(<Footer storefront={baseStorefront} />);
      for (const href of ["/estoque", "/favoritos", "/onde-estamos", "/vender"]) {
        expect(html).toContain(`href="${href}"`);
      }
      expect(html).toContain(`© ${new Date().getFullYear()} Loja Teste`);
      expect(html).not.toContain("Contato");
      expect(html).not.toContain("WhatsApp");
      expect(html).not.toContain("undefined");
    });

    it("loja completa: contatos e horário preenchidos", () => {
      const html = wrap(<Footer storefront={{ ...baseStorefront, ...full }} />);
      for (const txt of ["(19) 3441-0000", "WhatsApp", "Instagram", "Facebook", "Av. Brasil", "Seg a sex"]) {
        expect(html).toContain(txt);
      }
    });
  });

  describe("topo do estoque", () => {
    it("mostra o total real", () => {
      expect(wrap(<StockHero total={14} />)).toContain("14 veículos disponíveis");
      expect(wrap(<StockHero total={1} />)).toContain("1 veículo disponível");
      const unknown = wrap(<StockHero total={null} />);
      expect(unknown).not.toContain("null");
      expect(unknown).not.toContain("—");
    });
  });

  describe("card", () => {
    it("tem data-variant, link para o veículo e os dados do carro", () => {
      const vehicle = {
        ...makeVehicle(3),
        versionName: "Drive 1.3",
        fuelType: "FLEX",
        mileage: 45000,
        salePrice: 72900,
      };
      const html = wrap(<VehicleCardModerno vehicle={vehicle} />);
      expect(html).toContain('data-variant="moderno"');
      expect(html).toContain('href="/veiculo/id-3"');
      expect(html).toContain('aria-label="Carro 3"');
      expect(html).toContain("Fiat Modelo3");
      expect(html).toContain("Drive 1.3");
      expect(html).toContain("2020/2021");
      expect(html).toContain("45.000");
      expect(html).toContain("72.900");
      expect(html).toContain("Flex");
      expect(html).toContain("Favoritar");
    });

    it("sem foto usa o placeholder e sem combustível não mostra o chip", () => {
      const html = wrap(<VehicleCardModerno vehicle={makeVehicle(4)} />);
      expect(html).not.toContain("<img");
      expect(html).not.toContain("undefined");
    });
  });
});
