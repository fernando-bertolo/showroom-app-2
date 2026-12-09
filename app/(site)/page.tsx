import type { Metadata } from "next";

import { HomeGaleria } from "@/components/templates/HomeGaleria";
import { HomeLoja } from "@/components/templates/HomeLoja";
import { HomeNoite } from "@/components/templates/HomeNoite";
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

/** Quantos carros cada modelo mostra na página inicial. */
const HOME_SIZE = { PADRAO: 3, NOITE: 7, GALERIA: 6, LOJA: 6 } as const;

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function LandingPage() {
  const slug = await getSlug();
  const storefront = await getStorefront(slug);
  const template = await getActiveTemplate(storefront);
  // Só a Loja usa as facetas (busca por marca, modelo e ano).
  const [list, facets] = await Promise.all([
    getVehicles(slug, { size: HOME_SIZE[template], page: 0 }),
    template === "LOJA" ? getVehicleFacets(slug) : Promise.resolve(null),
  ]);

  const props: HomeProps = {
    storefront: storefront ?? EMPTY_STOREFRONT,
    total: list?.metadata.totalElements ?? 0,
    vehicles: list?.content ?? [],
    facets,
  };

  switch (template) {
    case "NOITE":
      return <HomeNoite {...props} />;
    case "GALERIA":
      return <HomeGaleria {...props} />;
    case "LOJA":
      return <HomeLoja {...props} />;
    default:
      return <HomePadrao {...props} />;
  }
}
