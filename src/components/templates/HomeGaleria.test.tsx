import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ContactProvider } from "@/stores/contact";
import { FavoritesProvider } from "@/stores/favorites";
import { TemplateProvider } from "@/stores/template";

import { homeProps, makeVehicle } from "./fixtures";
import { HomeGaleria } from "./HomeGaleria";

import type { HomeProps } from "./types";

function render(props: HomeProps) {
  return renderToStaticMarkup(
    <TemplateProvider template="GALERIA">
      <ContactProvider>
        <FavoritesProvider>
          <HomeGaleria {...props} />
        </FavoritesProvider>
      </ContactProvider>
    </TemplateProvider>,
  );
}

describe("HomeGaleria", () => {
  it("mostra no máximo 6 carros com VER VEÍCULO e o link para todo o estoque", () => {
    const vehicles = Array.from({ length: 8 }, (_, i) => makeVehicle(i + 1));
    const html = render(homeProps({ vehicles }));
    expect(html.match(/VER VEÍCULO/g)).toHaveLength(6);
    expect(html).toContain("Carro 6");
    expect(html).not.toContain("Carro 7");
    expect(html).toContain("Ver todo o estoque");
    expect(html).toContain('href="/estoque"');
  });

  it("sem about não há título Sobre", () => {
    const html = render(homeProps({ vehicles: [makeVehicle(1)] }));
    expect(html).not.toContain("Sobre");
  });

  it("com about e diferenciais mostra os dois", () => {
    const html = render(
      homeProps({
        storefront: { about: "Loja de família", differentials: ["ENTREGA"] },
        vehicles: [makeVehicle(1)],
      }),
    );
    expect(html).toContain("Sobre a loja");
    expect(html).toContain("Loja de família");
    expect(html).toContain("Entrega");
  });

  it("estoque vazio mostra estado vazio", () => {
    const html = render(homeProps({ total: 0 }));
    expect(html).toContain("O estoque está sendo atualizado");
  });
});
