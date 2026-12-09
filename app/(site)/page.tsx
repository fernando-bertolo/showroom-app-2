import { HomePadrao } from "@/components/templates/HomePadrao";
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

export default async function LandingPage() {
  const slug = await getSlug();
  const [storefront, list] = await Promise.all([
    getStorefront(slug),
    getVehicles(slug, { size: 3, page: 0 }),
  ]);
  const template = await getActiveTemplate(storefront);
  // O Padrão não usa as facetas; evita a chamada extra.
  const facets = template === "PADRAO" ? null : await getVehicleFacets(slug);

  const props: HomeProps = {
    storefront: storefront ?? EMPTY_STOREFRONT,
    total: list?.metadata.totalElements ?? 0,
    vehicles: list?.content ?? [],
    facets,
  };

  switch (template) {
    // Noite, Galeria e Loja entram na Task 4; até lá caem no Padrão.
    default:
      return <HomePadrao {...props} />;
  }
}
