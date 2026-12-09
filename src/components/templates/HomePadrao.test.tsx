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
});
