import type { HomeProps } from "@/components/templates/types";
import type { Storefront, VehicleSummary } from "@/types/vehicle";

/** Dados do cabeçalho e do rodapé de um modelo. */
export type ChromeProps = { storefront: Storefront };

/** Topo da página de estoque (título + total). */
export type StockHeroProps = { total: number | null };

export type VehicleCardProps = { vehicle: VehicleSummary };

/**
 * Peças de um modelo de vitrine. O card (client) fica fora daqui: é escolhido
 * em `components/vehicle/VehicleCard`, que roda no cliente.
 */
export interface ModelParts {
  Header: (props: ChromeProps) => React.ReactNode;
  Footer: (props: ChromeProps) => React.ReactNode;
  Home: (props: HomeProps) => React.ReactNode;
  StockHero: (props: StockHeroProps) => React.ReactNode;
  /** Quantos carros a página inicial busca. */
  homeSize: number;
  /** A página inicial usa as facetas (marcas e anos do estoque)? */
  usesFacets: boolean;
}
