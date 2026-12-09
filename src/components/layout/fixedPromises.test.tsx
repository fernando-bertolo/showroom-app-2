import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { HomeHero } from "@/components/landing/Carousel";
import { FinancingForm } from "@/components/financing/FinancingForm";
import { Footer } from "@/components/layout/Footer";
import { SellCarForm } from "@/components/sell/SellCarForm";
import { Hero } from "@/components/vehicle/Hero";
import { PriceCard } from "@/components/vehicle/PriceCard";
import { baseStorefront, makeVehicle } from "@/components/templates/fixtures";
import { ContactProvider } from "@/stores/contact";
import { FavoritesProvider } from "@/stores/favorites";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: () => {}, replace: () => {} }),
  usePathname: () => "/",
}));

/** Nenhum texto fixo do site pode prometer o que a loja não marcou. */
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
];

function expectNoPromise(html: string) {
  const text = html.toLowerCase();
  for (const p of PROMISES) expect(text, `contém "${p}"`).not.toContain(p);
}

describe("textos fixos sem promessas", () => {
  it("topo da página inicial (com e sem banner)", () => {
    for (const bannerUrl of [null, "https://x/banner.jpg"]) {
      expectNoPromise(
        renderToStaticMarkup(
          <ContactProvider>
            <HomeHero bannerUrl={bannerUrl} tradeName="Loja" />
          </ContactProvider>,
        ),
      );
    }
  });

  it("rodapé", () => {
    expectNoPromise(renderToStaticMarkup(<Footer storefront={baseStorefront} />));
  });

  it("topo do estoque", () => {
    expectNoPromise(renderToStaticMarkup(<Hero total={5} />));
  });

  it("cartão de preço da ficha", () => {
    expectNoPromise(
      renderToStaticMarkup(
        <FavoritesProvider>
          <PriceCard vehicle={makeVehicle(1)} whatsapp={null} />
        </FavoritesProvider>,
      ),
    );
  });

  it("formulário de financiamento (etapa da ficha)", () => {
    expectNoPromise(
      renderToStaticMarkup(<FinancingForm whatsapp={null} vehicles={[makeVehicle(1)]} />),
    );
    expect(
      renderToStaticMarkup(<FinancingForm whatsapp={null} vehicles={[]} />).toLowerCase(),
    ).not.toContain("sem compromisso");
  });

  it("página de venda", () => {
    expectNoPromise(renderToStaticMarkup(<SellCarForm whatsapp={null} />));
  });
});
