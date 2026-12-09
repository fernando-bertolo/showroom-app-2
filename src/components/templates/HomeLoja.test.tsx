import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ContactProvider } from "@/stores/contact";
import { FavoritesProvider } from "@/stores/favorites";
import { TemplateProvider } from "@/stores/template";

import { facets, homeProps, makeVehicle } from "./fixtures";
import { HomeLoja } from "./HomeLoja";

import type { HomeProps } from "./types";

function render(props: HomeProps) {
  return renderToStaticMarkup(
    <TemplateProvider template="LOJA">
      <ContactProvider>
        <FavoritesProvider>
          <HomeLoja {...props} />
        </FavoritesProvider>
      </ContactProvider>
    </TemplateProvider>,
  );
}

describe("HomeLoja", () => {
  it("busca leva ao /estoque com marcas, modelos e anos das facetas", () => {
    const html = render(homeProps({ facets, vehicles: [makeVehicle(1)] }));
    expect(html).toContain('action="/estoque"');
    expect(html).toContain('name="brand"');
    expect(html).toContain('name="model"');
    expect(html).toContain('name="minYear"');
    for (const txt of ["Fiat", "Honda", "2022", "2020", "2018", "Todas as marcas"]) {
      expect(html).toContain(txt);
    }
  });

  it("com facetas nulas o formulário ainda renderiza", () => {
    const html = render(homeProps({ facets: null }));
    expect(html).toContain('action="/estoque"');
    expect(html).toContain("Todas as marcas");
  });

  it("tem o bloco de vender ou trocar apontando para /vender", () => {
    const html = render(homeProps({ storefront: { differentials: ["ACEITA_TROCA"] } }));
    expect(html).toContain("Quer vender ou trocar o seu?");
    expect(html).toContain('href="/vender"');
  });

  it("sem o diferencial de troca o bloco só fala em vender", () => {
    const html = render(homeProps({ storefront: { differentials: ["GARANTIA"] } }));
    expect(html).toContain("Quer vender o seu carro?");
    expect(html).not.toContain("trocar o seu");
    expect(html).toContain('href="/vender"');
  });

  it("mostra no máximo 6 carros e sem dados não mostra Sobre", () => {
    const vehicles = Array.from({ length: 8 }, (_, i) => makeVehicle(i + 1));
    const html = render(homeProps({ vehicles }));
    expect(html).toContain("Carro 6");
    expect(html).not.toContain("Carro 7");
    expect(html).not.toContain("Sobre a loja");
  });

  it("diferenciais aparecem em selos", () => {
    const html = render(homeProps({ storefront: { differentials: ["ACEITA_TROCA"] } }));
    expect(html).toContain("Aceita troca");
  });
});
