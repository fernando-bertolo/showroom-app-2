import type { Storefront, VehicleFacets, VehicleSummary } from "@/types/vehicle";

/** Dados que a página inicial entrega a cada modelo de vitrine. */
export type HomeProps = {
  storefront: Storefront;
  total: number;
  vehicles: VehicleSummary[];
  facets: VehicleFacets | null;
};
