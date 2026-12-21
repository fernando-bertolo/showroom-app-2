import type { Metadata } from "next";

import { modelParts } from "@/components/models";
import {
  getActiveTemplate,
  getSlug,
  getStorefront,
  getVehicleFacets,
  getVehicles,
} from "@/lib/api";

import type { HomeProps } from "@/components/templates/types";
import type { Storefront } from "@/types/vehicle";

const EMPTY_STOREFRONT: Storefront = {
  tradeName: "nossa loja",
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

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function LandingPage() {
  const slug = await getSlug();
  const storefront = await getStorefront(slug);
  const template = await getActiveTemplate(storefront);
  const { Home, homeSize, usesFacets } = modelParts(template);
  const [list, facets] = await Promise.all([
    getVehicles(slug, { size: homeSize, page: 0 }),
    usesFacets ? getVehicleFacets(slug) : Promise.resolve(null),
  ]);

  const props: HomeProps = {
    storefront: storefront ?? EMPTY_STOREFRONT,
    total: list?.metadata.totalElements ?? 0,
    vehicles: list?.content ?? [],
    facets,
  };

  return <Home {...props} />;
}
