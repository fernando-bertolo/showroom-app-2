import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ContactProvider } from "@/stores/contact";
import { FavoritesProvider } from "@/stores/favorites";
import { TemplateProvider } from "@/stores/template";

import { homeProps, makeVehicle } from "./fixtures";
import { HomeNoite } from "./HomeNoite";

import type { HomeProps } from "./types";

function render(props: HomeProps) {
  return renderToStaticMarkup(
    <TemplateProvider template="NOITE">
      <ContactProvider>
        <FavoritesProvider>
          <HomeNoite {...props} />
        </FavoritesProvider>
      </ContactProvider>
    </TemplateProvider>,
  );
}

describe("HomeNoite", () => {
  it("destaca o primeiro carro com foto, com link e WhatsApp contável", () => {
    const html = render(
      homeProps({
        storefront: { whatsapp: "11999998888" },
        vehicles: [makeVehicle(1), makeVehicle(2, "https://x/2.jpg"), makeVehicle(3, "https://x/3.jpg")],
      }),
    );
    const hero = html.slice(0, html.indexOf("data-noite-grid"));
    expect(hero).toContain("Carro 2");
    expect(hero).not.toContain("Carro 3");
    expect(hero).toContain('href="/veiculo/id-2"');
    expect(hero).toMatch(/<a[^>]*href="https:\/\/wa\.me\/[^"]*"[^>]*data-vehicle-id="id-2"/);
    expect(html).toContain("Loja Teste");
  });

  it("sem WhatsApp da loja não mostra o botão", () => {
    const html = render(homeProps({ vehicles: [makeVehicle(1, "https://x/1.jpg")] }));
    expect(html).not.toContain("wa.me");
  });

  it("sem carro com foto não há destaque e aparece o nome da loja", () => {
    const html = render(homeProps({ vehicles: [makeVehicle(1), makeVehicle(2)] }));
    expect(html).not.toContain("data-noite-featured");
    expect(html).toContain("Loja Teste");
    expect(html).toContain("Carro 1");
  });

  it("a chamada para os demais carros só aparece com mais de um carro no estoque", () => {
    const one = render(homeProps({ total: 1, vehicles: [makeVehicle(1, "https://x/1.jpg")] }));
    expect(one).not.toContain("demais carros");
    const many = render(
      homeProps({ total: 3, vehicles: [makeVehicle(1, "https://x/1.jpg")] }),
    );
    expect(many).toContain("Veja os demais carros");
  });

  it("estoque vazio mostra a mensagem de estoque em atualização", () => {
    const html = render(homeProps({ total: 0 }));
    expect(html).toContain("O estoque está sendo atualizado");
    expect(html).toContain("Loja Teste");
  });

  it("sem sobre nem diferenciais não mostra título solto", () => {
    const html = render(homeProps({ vehicles: [makeVehicle(1, "https://x/1.jpg")] }));
    expect(html).not.toContain("Sobre a loja");
  });
});
