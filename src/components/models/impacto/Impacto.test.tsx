import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { baseStorefront, facets, homeProps, makeVehicle } from "@/components/templates/fixtures";
import { ContactProvider } from "@/stores/contact";
import { FavoritesProvider } from "@/stores/favorites";
import { TemplateProvider } from "@/stores/template";

import { instagramHandle } from "./brand";
import { FooterImpacto } from "./Footer";
import { HeaderImpacto } from "./Header";
import { HomeImpacto } from "./Home";
import { StockHeroImpacto } from "./StockHero";
import { VehicleCardImpacto } from "./VehicleCard";

import { impacto } from ".";

import type { HomeProps } from "@/components/templates/types";
import type { Storefront } from "@/types/vehicle";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: () => {}, replace: () => {} }),
  usePathname: () => "/estoque",
}));

function wrap(node: React.ReactNode) {
  return renderToStaticMarkup(
    <TemplateProvider template="IMPACTO">
      <ContactProvider>
        <FavoritesProvider>{node}</FavoritesProvider>
      </ContactProvider>
    </TemplateProvider>,
  );
}

const renderHome = (props: HomeProps) => wrap(<HomeImpacto {...props} />);

/** Só o texto visível (as classes do Tailwind têm colchetes). */
const visible = (html: string) => html.replace(/<[^>]*>/g, " ");

const full: Partial<Storefront> = {
  phone: "(19) 3441-0000",
  whatsapp: "5519999990000",
  address: "Av. Brasil, 1200 - Centro, Limeira/SP",
  businessHours: "Seg a sex 8h às 18h",
  instagramUrl: "https://instagram.com/autocenterlimeira/",
  facebookUrl: "https://facebook.com/autocenterlimeira",
  about: "Loja de família\nDesde 1990",
  differentials: ["ACEITA_TROCA", "FINANCIAMENTO", "GARANTIA", "LAUDO_CAUTELAR", "ENTREGA", "DOCUMENTACAO"],
  warrantyMonths: 3,
  planWatermark: true,
};

/** Textos que não podem aparecer sem dado (promessas e números inventados). */
const INVENTED = [
  "garantia",
  "laudo",
  "cautelar",
  "revisado",
  "procedência",
  "0,99",
  "taxa",
  "% a.m",
  "estrelas",
  "clientes",
  "anos de",
  "suv",
  "sedã",
  "câmbio",
  "blindad",
  "importad",
  "bancos parceiros",
];

describe("Home Impacto", () => {
  it("loja vazia: sem promessas, sem seções condicionais, sem colchetes nem undefined", () => {
    const html = renderHome(homeProps({ total: 0, vehicles: [] }));
    const text = visible(html).toLowerCase();
    for (const t of INVENTED) expect(text, `contém "${t}"`).not.toContain(t);
    for (const t of [
      "Financiamento em 4 passos",
      "Simular financiamento",
      "Entrega do seu carro",
      "Sobre a loja",
      "Siga ",
      "Instagram",
      "Destaque",
      "Na vitrine agora",
      "data-impacto-differentials",
    ]) {
      expect(html, `contém "${t}"`).not.toContain(t);
    }
    expect(visible(html)).not.toContain("[");
    expect(html).not.toContain("undefined");
    expect(html).not.toContain("NaN");
    // Sem carros: mensagem curta e CTA de contato.
    expect(html).toContain("O estoque está sendo atualizado");
    expect(html).toContain("Falar com a loja");
  });

  it("loja completa: seções condicionais, destaque = primeiro carro, resto na vitrine", () => {
    const vehicles = Array.from({ length: 9 }, (_, i) => makeVehicle(i + 1, `https://x/${i + 1}.jpg`));
    const html = renderHome(homeProps({ storefront: full, total: 14, vehicles, facets }));

    expect(html).toContain("Financiamento em 4 passos");
    expect(html).toContain('href="/financiamento"');
    expect(html).toContain("Entrega do seu carro");
    expect(html).toContain("Sobre a loja");
    expect(html).toContain("Loja de família");
    expect(html).toContain("Desde 1990");
    expect(html).toContain("Siga @autocenterlimeira");
    expect(html).toContain('href="https://instagram.com/autocenterlimeira/"');
    expect(html).toContain("Garantia de 3 meses");
    expect(html).toContain("Laudo cautelar");
    expect(html).toContain("Ver os 14 carros");

    // Destaque = primeiro carro; os outros 8 vão para a vitrine.
    const featured = html.slice(html.indexOf("data-impacto-featured"));
    expect(featured).toContain("Destaque");
    expect(featured.indexOf("Modelo1")).toBeLessThan(featured.indexOf("Na vitrine agora"));
    expect(featured).toContain('href="/veiculo/id-1"');
    const vitrine = html.slice(html.indexOf("Na vitrine agora"));
    expect(vitrine).not.toContain('href="/veiculo/id-1"');
    expect(vitrine.match(/data-variant="impacto"/g)).toHaveLength(8);
    // Sem taxa nem parcela calculada no financiamento.
    expect(html).not.toContain("0,99");
    expect(visible(html)).not.toContain("[");
    expect(html).not.toContain("undefined");
  });

  it("financiamento e entrega dependem do diferencial marcado", () => {
    const vehicles = [makeVehicle(1)];
    const onlyDelivery = renderHome(
      homeProps({ storefront: { differentials: ["ENTREGA"] }, vehicles }),
    );
    expect(onlyDelivery).toContain("Entrega do seu carro");
    expect(onlyDelivery).not.toContain("Financiamento em 4 passos");

    const onlyFinancing = renderHome(
      homeProps({ storefront: { differentials: ["FINANCIAMENTO"] }, vehicles }),
    );
    expect(onlyFinancing).toContain("Financiamento em 4 passos");
    expect(onlyFinancing).not.toContain("Entrega do seu carro");
    expect(onlyFinancing.toLowerCase()).not.toContain("garantia");
  });

  it("um carro só: vira o destaque e a vitrine some", () => {
    const html = renderHome(homeProps({ total: 1, vehicles: [makeVehicle(1)] }));
    expect(html).toContain("Destaque");
    expect(html).not.toContain("Na vitrine agora");
    expect(html).toContain("Ver o carro");
  });

  it("foto grande: banner; sem banner, foto do primeiro carro; sem nada, bloco de cor", () => {
    const banner = renderHome(
      homeProps({ storefront: { bannerUrl: "https://x/banner.jpg" }, vehicles: [makeVehicle(1, "https://x/c1.jpg")] }),
    );
    expect(banner).toContain('src="https://x/banner.jpg"');

    const car = renderHome(homeProps({ vehicles: [makeVehicle(1, "https://x/c1.jpg")] }));
    expect(car.indexOf('src="https://x/c1.jpg"')).toBeLessThan(car.indexOf("Destaque"));

    const none = renderHome(homeProps({ vehicles: [] }));
    expect(none).not.toContain("<img");
    expect(none).toContain("bg-primary");
  });
});

describe("instagramHandle", () => {
  it("extrai o usuário da URL", () => {
    expect(instagramHandle("https://www.instagram.com/loja.x/")).toBe("@loja.x");
    expect(instagramHandle("instagram.com/loja_x?igsh=1")).toBe("@loja_x");
    expect(instagramHandle("https://instagram.com/")).toBeNull();
    expect(instagramHandle(null)).toBeNull();
  });

  it("sem usuário na URL, o título não inventa um @", () => {
    const html = renderHome(homeProps({ storefront: { instagramUrl: "https://instagram.com/" } }));
    expect(html).toContain("Siga no Instagram");
  });
});

describe("Header Impacto", () => {
  it("logo/nome, navegação com ativo, favoritos, telefone e contato", () => {
    const html = wrap(<HeaderImpacto storefront={{ ...baseStorefront, ...full }} />);
    for (const href of ["/", "/estoque", "/financiamento", "/vender", "/onde-estamos", "/favoritos"]) {
      expect(html).toContain(`href="${href}"`);
    }
    expect(html).toMatch(/aria-current="page"[^>]*href="\/estoque"|href="\/estoque"[^>]*aria-current="page"/);
    expect(html).toContain('href="tel:+551934410000"');
    expect(html).toContain("Falar com a loja");
    expect(html).toContain("Limeira");
  });

  it("com logo usa a imagem; sem telefone nem endereço, sem faixa superior", () => {
    const html = wrap(<HeaderImpacto storefront={{ ...baseStorefront, logoUrl: "https://x/logo.png" }} />);
    expect(html).toContain('src="https://x/logo.png"');
    expect(html).not.toContain("data-impacto-topbar");
    expect(html).not.toContain("tel:");
  });
});

describe("Footer Impacto", () => {
  it("Revintz só com planWatermark", () => {
    expect(renderToStaticMarkup(<FooterImpacto storefront={{ ...baseStorefront, planWatermark: true }} />)).toContain(
      "Revintz",
    );
    expect(renderToStaticMarkup(<FooterImpacto storefront={baseStorefront} />)).not.toContain("Revintz");
  });

  it("contatos só os preenchidos e links da loja", () => {
    const empty = renderToStaticMarkup(<FooterImpacto storefront={baseStorefront} />);
    for (const t of ["WhatsApp", "Instagram", "Facebook", "tel:", "Contato"]) expect(empty).not.toContain(t);
    for (const href of ["/estoque", "/favoritos", "/onde-estamos", "/vender"]) {
      expect(empty).toContain(`href="${href}"`);
    }
    expect(empty).toContain(`© ${new Date().getFullYear()} Loja Teste`);

    const html = renderToStaticMarkup(<FooterImpacto storefront={{ ...baseStorefront, ...full }} />);
    for (const t of ["WhatsApp", "Instagram", "Facebook", "tel:+551934410000", "Av. Brasil", "Seg a sex"]) {
      expect(html).toContain(t);
    }
  });
});

describe("Card Impacto", () => {
  it("data-variant, link para a ficha, favorito, dados e preço", () => {
    const v = { ...makeVehicle(7), versionName: "1.3 Drive", fuelType: "FLEX" } as ReturnType<typeof makeVehicle>;
    const html = wrap(<VehicleCardImpacto vehicle={v} />);
    expect(html).toContain('data-variant="impacto"');
    expect(html).toContain('href="/veiculo/id-7"');
    expect(html).toContain('aria-label="Carro 7"');
    expect(html).toContain('aria-label="Favoritar"');
    expect(html).toContain("Fiat");
    expect(html).toContain("Modelo7");
    expect(html).toContain("1.3 Drive");
    expect(html).toContain("2020/2021");
    expect(html).toContain("30.000");
    expect(html).toContain("55.000");
    expect(html).toContain("Flex");
  });
});

describe("Topo do estoque e registro", () => {
  it("mostra o total real", () => {
    expect(renderToStaticMarkup(<StockHeroImpacto total={14} />)).toContain("14 carros à venda agora.");
    expect(renderToStaticMarkup(<StockHeroImpacto total={1} />)).toContain("1 carro à venda agora.");
    const none = renderToStaticMarkup(<StockHeroImpacto total={null} />);
    expect(none).not.toContain("null");
    expect(none).not.toContain("undefined");
  });

  it("homeSize e facetas", () => {
    expect(impacto.homeSize).toBe(9);
    expect(impacto.usesFacets).toBe(false);
  });
});
