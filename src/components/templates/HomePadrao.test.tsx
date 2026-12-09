import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ContactProvider } from "@/stores/contact";
import { FavoritesProvider } from "@/stores/favorites";

import { HomePadrao } from "./HomePadrao";

import type { HomeProps } from "./types";
import type { Storefront } from "@/types/vehicle";

const base: Storefront = {
  tradeName: "Loja Teste",
  logoUrl: null,
  bannerUrl: null,
  primaryColor: null,
  secondaryColor: null,
  whatsapp: null,
  phone: null,
  address: null,
  businessHours: null,
  instagramUrl: null,
  facebookUrl: null,
  planWatermark: false,
};

function render(storefront: Partial<Storefront> = {}, total = 12) {
  const props: HomeProps = {
    storefront: { ...base, ...storefront },
    total,
    vehicles: [],
    facets: null,
  };
  return renderToStaticMarkup(
    <ContactProvider>
      <FavoritesProvider>
        <HomePadrao {...props} />
      </FavoritesProvider>
    </ContactProvider>,
  );
}

describe("HomePadrao", () => {
  it("sem dados da loja não mostra promessas fixas nem blocos vazios", () => {
    const html = render();
    for (const txt of ["Sobre a loja", "Por que", "3 meses", "0,99%", "vistoria cautelar"]) {
      expect(html.toLowerCase()).not.toContain(txt.toLowerCase());
    }
  });

  it("mostra o texto Sobre a loja em parágrafos", () => {
    const html = render({ about: "Loja de família\nDesde 1990" });
    expect(html).toContain("Sobre a loja");
    expect(html).toContain("<p");
    expect(html).toContain("Loja de família");
    expect(html).toContain("Desde 1990");
  });

  it("mostra diferenciais marcados e o número de carros na faixa", () => {
    const html = render({ differentials: ["FINANCIAMENTO"] }, 12);
    expect(html).toContain("Financiamento");
    expect(html).toContain("12");
    expect(html).toContain("veículos em estoque");
  });

  const strip = (html: string) => {
    const start = html.indexOf("data-home-strip");
    return html.slice(start, html.indexOf("<section", start));
  };

  it("o diferencial aparece na faixa, não só nos cartões", () => {
    const html = render({ differentials: ["FINANCIAMENTO"] });
    expect(strip(html)).toContain("Financiamento");
  });

  it("com mais de 3 diferenciais a faixa mostra só 3", () => {
    const html = render({
      differentials: ["ACEITA_TROCA", "FINANCIAMENTO", "ENTREGA", "DOCUMENTACAO"],
    });
    const faixa = strip(html);
    expect(faixa).toContain("Aceita troca");
    expect(faixa).toContain("Financiamento");
    expect(faixa).toContain("Entrega");
    expect(faixa).not.toContain("Documentação em dia");
    expect(html).toContain("Documentação em dia");
  });

  it("só diferenciais: sem título Sobre a loja", () => {
    const html = render({ differentials: ["ENTREGA"] });
    expect(html).not.toContain("Sobre a loja");
    expect(html).toContain("Entrega");
  });

  it("só about: sem o bloco de cartões de diferenciais", () => {
    const html = render({ about: "Loja de família" });
    expect(html).toContain("Sobre a loja");
    expect(html).not.toContain("rounded-xl border border-border bg-card p-6 shadow-sm");
  });

  it("Conheça o estoque e Como chegar ficam visíveis sem about nem diferenciais", () => {
    const html = render();
    expect(html).toContain("Conheça o estoque");
    expect(html).toContain("Como chegar");
    expect(html).toContain('href="/onde-estamos"');
  });

  it("os dois botões aparecem uma vez só quando há about", () => {
    const html = render({ about: "Texto", differentials: ["ENTREGA"] });
    expect(html.match(/Conheça o estoque/g)).toHaveLength(1);
    expect(html.match(/Como chegar/g)).toHaveLength(1);
  });
});
