import { PremiumFooter } from "./Footer";
import { PremiumHeader } from "./Header";
import { HomePremium } from "./Home";
import { PremiumStockHero } from "./StockHero";

import type { ModelParts } from "../types";

export const premium: ModelParts = {
  Header: ({ storefront }) => <PremiumHeader storefront={storefront} />,
  Footer: ({ storefront }) => <PremiumFooter storefront={storefront} />,
  Home: (props) => <HomePremium {...props} />,
  StockHero: ({ total }) => <PremiumStockHero total={total} />,
  homeSize: 10,
  usesFacets: true,
};
