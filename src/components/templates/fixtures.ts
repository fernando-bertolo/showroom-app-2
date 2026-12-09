import type { HomeProps } from "./types";
import type { Storefront, VehicleFacets, VehicleSummary } from "@/types/vehicle";

export const baseStorefront: Storefront = {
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

export function makeVehicle(n: number, coverImage: string | null = null): VehicleSummary {
  return {
    publicId: `id-${n}`,
    name: `Carro ${n}`,
    brandName: "Fiat",
    modelName: `Modelo${n}`,
    versionName: null,
    manufacturerYear: 2020,
    modelYear: 2021,
    color: null,
    mileage: 30000,
    fuelType: null,
    salePrice: 55000,
    coverImage,
  } as unknown as VehicleSummary;
}

export const facets: VehicleFacets = {
  brands: [
    { name: "Fiat", models: ["Argo", "Uno"] },
    { name: "Honda", models: ["Civic"] },
  ],
  years: [2022, 2020, 2018],
};

export function homeProps(over: Partial<Omit<HomeProps, "storefront">> & { storefront?: Partial<Storefront> } = {}): HomeProps {
  const { storefront, ...rest } = over;
  return {
    storefront: { ...baseStorefront, ...storefront },
    total: 12,
    vehicles: [],
    facets: null,
    ...rest,
  };
}
