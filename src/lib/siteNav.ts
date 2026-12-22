import type { ShowroomDifferential } from "@/types/vehicle";

const SITE_NAV = [
  { to: "/", label: "Início", exact: true },
  { to: "/estoque", label: "Estoque", exact: false },
  { to: "/financiamento", label: "Financiamento", exact: false },
  { to: "/vender", label: "Venda seu carro", exact: false },
  { to: "/onde-estamos", label: "Onde estamos", exact: false },
] as const;

/** Menu do site, igual em todos os modelos. Financiamento só se a loja marcou que financia. */
export function siteNav(differentials: readonly ShowroomDifferential[] | null | undefined) {
  if (differentials?.includes("FINANCIAMENTO")) return SITE_NAV;
  return SITE_NAV.filter((item) => item.to !== "/financiamento");
}
