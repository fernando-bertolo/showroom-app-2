import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { FavoritesProvider } from "@/stores/favorites";
import { TemplateProvider } from "@/stores/template";

import { VehicleCard } from "./VehicleCard";

import type { ShowroomTemplate, VehicleSummary } from "@/types/vehicle";

const vehicle = {
  publicId: "abc",
  name: "Fiat Argo",
  brandName: "Fiat",
  modelName: "Argo",
  versionName: "1.3",
  manufacturerYear: 2020,
  modelYear: 2021,
  color: null,
  mileage: 30000,
  fuelType: null,
  salePrice: 55000,
  coverImage: null,
} as unknown as VehicleSummary;

function render(template: ShowroomTemplate) {
  return renderToStaticMarkup(
    <TemplateProvider template={template}>
      <FavoritesProvider>
        <VehicleCard vehicle={vehicle} />
      </FavoritesProvider>
    </TemplateProvider>,
  );
}

describe("VehicleCard", () => {
  it("muda de variante conforme o modelo", () => {
    const padrao = render("PADRAO");
    const galeria = render("GALERIA");
    expect(galeria).not.toBe(padrao);
    expect(galeria).toContain('data-variant="galeria"');
    expect(padrao).toContain('data-variant="padrao"');
    expect(render("LOJA")).toContain('data-variant="loja"');
    expect(render("NOITE")).toContain('data-variant="noite"');
  });
});
