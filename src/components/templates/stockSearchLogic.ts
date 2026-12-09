import type { VehicleFacets } from "@/types/vehicle";

/**
 * Modelos para o select: os da marca escolhida; sem marca (ou marca desconhecida),
 * todos os modelos do estoque, sem repetir, em ordem alfabética.
 */
export function modelsFor(facets: VehicleFacets | null, brand: string): string[] {
  const brands = facets?.brands ?? [];
  const chosen = brand ? brands.find((b) => b.name === brand) : undefined;
  if (chosen) return chosen.models;
  return [...new Set(brands.flatMap((b) => b.models))].sort((a, b) => a.localeCompare(b, "pt-BR"));
}

/** Nomes dos campos vazios, que não devem ir na URL do /estoque. */
export function emptyFields(fields: Record<string, string>): string[] {
  return Object.entries(fields)
    .filter(([, value]) => value.trim() === "")
    .map(([name]) => name);
}
