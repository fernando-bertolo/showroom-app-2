import { FooterImpacto } from "./Footer";
import { HeaderImpacto } from "./Header";
import { HomeImpacto } from "./Home";
import { StockHeroImpacto } from "./StockHero";

import type { ModelParts } from "../types";

/** Modelo Impacto: títulos em Archivo caixa alta, destaque vermelho e fundo creme. */
export const impacto: ModelParts = {
  Header: (props) => <HeaderImpacto {...props} />,
  Footer: (props) => <FooterImpacto {...props} />,
  Home: (props) => <HomeImpacto {...props} />,
  StockHero: (props) => <StockHeroImpacto {...props} />,
  // 1 carro em destaque + 2 linhas de 4 na vitrine.
  homeSize: 9,
  usesFacets: false,
};
