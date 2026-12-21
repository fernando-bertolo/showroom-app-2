import { FooterModerno } from "./Footer";
import { HeaderModerno } from "./Header";
import { HomeModerno } from "./Home";
import { StockHeroModerno } from "./StockHero";

import type { ModelParts } from "../types";

/** Modelo Moderno: cabeçalho e hero escuros, destaque laranja, títulos em Space Grotesk. */
export const moderno: ModelParts = {
  Header: (props) => <HeaderModerno {...props} />,
  Footer: (props) => <FooterModerno {...props} />,
  Home: (props) => <HomeModerno {...props} />,
  StockHero: (props) => <StockHeroModerno {...props} />,
  homeSize: 6,
  usesFacets: true,
};
