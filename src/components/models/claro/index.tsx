import { ClaroFooter } from "./Footer";
import { ClaroHeader } from "./Header";
import { HomeClaro } from "./Home";
import { ClaroStockHero } from "./StockHero";

import type { ModelParts } from "../types";

export const claro: ModelParts = {
  Header: ({ storefront }) => <ClaroHeader storefront={storefront} />,
  Footer: ({ storefront }) => <ClaroFooter storefront={storefront} />,
  Home: (props) => <HomeClaro {...props} />,
  StockHero: ({ total }) => <ClaroStockHero total={total} />,
  homeSize: 8,
  usesFacets: true,
};
