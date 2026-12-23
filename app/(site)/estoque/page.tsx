import type { Metadata } from "next";

import { SearchX } from "lucide-react";

import { modelParts } from "@/components/models";
import { FilterPanel, type EstoqueFilters } from "@/components/vehicle/FilterPanel";
import { Pagination } from "@/components/vehicle/Pagination";
import { SortSelect } from "@/components/vehicle/SortSelect";
import { VehicleCard } from "@/components/vehicle/VehicleCard";
import { EmptyState } from "@/design-system/patterns/EmptyState";
import { ErrorState } from "@/design-system/patterns/ErrorState";
import {
  getActiveTemplate,
  getSlug,
  getStorefront,
  getVehicleFacets,
  getVehicles,
  type VehicleQuery,
  type VehicleSort,
} from "@/lib/api";
import { formatNumber } from "@/lib/format";
import { placeLabel, storefrontPlace } from "@/lib/seo";

/**
 * Canônico: /estoque, ou /estoque?page=N nas páginas seguintes. Filtros e
 * ordenação apontam para a lista sem filtro (são variações da mesma página).
 */
export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}): Promise<Metadata> {
  const slug = await getSlug();
  const [sp, storefront] = await Promise.all([searchParams, getStorefront(slug)]);
  const where = placeLabel(storefrontPlace(storefront));
  const filtered = ["brand", "model", "minYear", "maxYear", "maxKm", "sort"].some((k) =>
    first(sp[k]),
  );
  const page = toNumber(first(sp.page)) ?? 1;
  const canonical = !filtered && page > 1 ? `/estoque?page=${page}` : "/estoque";
  const tradeName = storefront?.tradeName;

  return {
    title: where ? `Carros à venda em ${where}` : "Estoque",
    description: tradeName
      ? `Todos os carros à venda na ${tradeName}${where ? ` em ${where}` : ""}: preços, fotos, ano e quilometragem.`
      : undefined,
    alternates: { canonical },
  };
}

const PAGE_SIZE = 12;

type RawSearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  const v = Array.isArray(value) ? value[0] : value;
  return v && v.trim() ? v.trim() : undefined;
}

function toNumber(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const n = Number(value.replace(/\D/g, ""));
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

const VALID_SORTS = new Set<VehicleSort>([
  "price_asc",
  "price_desc",
  "year_desc",
  "year_asc",
  "km_asc",
  "km_desc",
]);

function toSort(value: string | undefined): VehicleSort | undefined {
  return value && VALID_SORTS.has(value as VehicleSort) ? (value as VehicleSort) : undefined;
}

export default async function EstoquePage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const sp = await searchParams;

  const filters: EstoqueFilters = {
    brand: first(sp.brand),
    model: first(sp.model),
    minYear: first(sp.minYear),
    maxYear: first(sp.maxYear),
    maxKm: first(sp.maxKm),
  };
  const sort = toSort(first(sp.sort));
  const pageParam = toNumber(first(sp.page)) ?? 1; // URL 1-based

  const query: VehicleQuery = {
    brand: filters.brand,
    model: filters.model,
    minYear: toNumber(filters.minYear),
    maxYear: toNumber(filters.maxYear),
    maxKm: toNumber(filters.maxKm),
    sort,
    page: pageParam - 1, // API 0-based
    size: PAGE_SIZE,
  };

  const slug = await getSlug();
  const { StockHero } = modelParts(await getActiveTemplate(await getStorefront(slug)));
  const [data, unfiltered, facets] = await Promise.all([
    getVehicles(slug, query),
    getVehicles(slug, { size: 1, page: 0 }),
    getVehicleFacets(slug),
  ]);

  const total = unfiltered?.metadata.totalElements ?? null;

  // Search params "limpos" (só filtros ativos) para os links de paginação.
  const activeParams: Record<string, string> = {};
  for (const [key, value] of Object.entries(filters)) {
    if (value) activeParams[key] = value;
  }
  if (sort) activeParams.sort = sort;

  return (
    <>
      <StockHero total={total} />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[260px_1fr]">
          <div className="lg:sticky lg:top-20 lg:self-start">
            <FilterPanel
              key={Object.values(filters).join("|")}
              filters={filters}
              facets={facets}
            />
          </div>

          <section>
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-xl font-semibold tracking-tight">
                Veículos disponíveis
                {data && total != null && (
                  <span className="num ml-2 text-sm font-normal text-muted-foreground">
                    {formatNumber(data.metadata.totalElements)} de {formatNumber(total)}
                  </span>
                )}
              </h2>
              <SortSelect />
            </div>

            {!data ? (
              <ErrorState
                title="Não foi possível carregar o estoque"
                message="Tente recarregar a página em alguns instantes."
              />
            ) : data.content.length === 0 ? (
              <EmptyState
                icon={SearchX}
                title="Nenhum veículo encontrado"
                description="Tente remover alguns filtros ou pesquisar por outra marca."
              />
            ) : (
              <>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {data.content.map((v) => (
                    <VehicleCard key={v.publicId} vehicle={v} />
                  ))}
                </div>
                <Pagination metadata={data.metadata} searchParams={activeParams} />
              </>
            )}
          </section>
        </div>
      </main>
    </>
  );
}
