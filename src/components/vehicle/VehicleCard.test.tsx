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
  it("cada modelo tem o seu card", () => {
    for (const template of ["PADRAO", "MODERNO", "PREMIUM", "CLARO", "IMPACTO"] as const) {
      const html = render(template);
      expect(html).toContain(`data-variant="${template.toLowerCase()}"`);
      expect(html).toContain('href="/veiculo/abc"');
      expect(html).toContain("Fiat");
      expect(html).toContain("Argo");
    }
  });
});
