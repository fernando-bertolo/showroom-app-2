import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { HomePadrao } from "@/components/templates/HomePadrao";
import { Hero } from "@/components/vehicle/Hero";

import { claro } from "./claro";
import { impacto } from "./impacto";
import { moderno } from "./moderno";
import { premium } from "./premium";

import type { ModelParts } from "./types";
import type { ShowroomTemplate } from "@/types/vehicle";

const padrao: ModelParts = {
  Header: ({ storefront }) => (
    <Header
      tradeName={storefront.tradeName}
      logoUrl={storefront.logoUrl}
      phone={storefront.phone}
      differentials={storefront.differentials}
    />
  ),
  Footer: ({ storefront }) => <Footer storefront={storefront} />,
  Home: (props) => <HomePadrao {...props} />,
  StockHero: ({ total }) => <Hero total={total} />,
  homeSize: 3,
  usesFacets: false,
};

const MODELS: Record<ShowroomTemplate, ModelParts> = {
  PADRAO: padrao,
  MODERNO: moderno,
  PREMIUM: premium,
  CLARO: claro,
  IMPACTO: impacto,
};

/** Peças (cabeçalho, rodapé, página inicial, topo do estoque) do modelo em vigor. */
export function modelParts(template: ShowroomTemplate): ModelParts {
  return MODELS[template];
}
