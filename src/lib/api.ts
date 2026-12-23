import "server-only";

import { headers } from "next/headers";

import { externalUrl, titleCase } from "@/lib/format";
import { PREVIEW_TEMPLATE_HEADER, parseTemplateParam, resolveTemplate } from "@/lib/template";
import { defaultSlug } from "@/lib/tenant";

import type {
  PageResponse,
  ShowroomTemplate,
  Storefront,
  VehicleDetail,
  VehicleFacets,
  VehicleSummary,
} from "@/types/vehicle";

const API_BASE_URL = process.env.API_BASE_URL || "http://localhost:8080/api/v1";

const REVALIDATE_SECONDS = 60;

/** Slug do tenant atual, propagado pelo middleware via `x-branch-slug`. */
export async function getSlug(): Promise<string> {
  const h = await headers();
  return h.get("x-branch-slug") ?? defaultSlug();
}

async function fetchJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      next: { revalidate: REVALIDATE_SECONDS },
      headers: { accept: "application/json" },
    });
    if (res.status === 404) return null;
    if (!res.ok) {
      console.error(`[showroom-api] ${path} respondeu ${res.status}`);
      return null;
    }
    return (await res.json()) as T;
  } catch (error) {
    // API fora do ar (inclusive durante o build) — degrada com fallback.
    console.error(`[showroom-api] falha ao buscar ${path}`, error);
    return null;
  }
}

/** Configuração pública da vitrine. null = inexistente/inativa/indisponível. */
export async function getStorefront(slug: string): Promise<Storefront | null> {
  const storefront = await fetchJson<Storefront>(`/showroom/${encodeURIComponent(slug)}`);
  if (!storefront) return null;
  // A API guarda o texto como a loja digitou ("instagram.com/loja"): sem isto o link vira relativo.
  return {
    ...storefront,
    instagramUrl: externalUrl(storefront.instagramUrl),
    facebookUrl: externalUrl(storefront.facebookUrl),
  };
}

/** Modelo de prévia pedido na URL (?modelo= válido, via middleware), ou null. */
export async function getPreviewTemplate(): Promise<ShowroomTemplate | null> {
  const h = await headers();
  return parseTemplateParam(h.get(PREVIEW_TEMPLATE_HEADER));
}

/** Modelo em vigor: preview (`?modelo=` via middleware) vence o salvo. */
export async function getActiveTemplate(storefront: Storefront | null): Promise<ShowroomTemplate> {
  const h = await headers();
  return resolveTemplate(storefront?.template, h.get(PREVIEW_TEMPLATE_HEADER));
}

export type VehicleSort =
  | "price_asc"
  | "price_desc"
  | "year_desc"
  | "year_asc"
  | "km_asc"
  | "km_desc";

export interface VehicleQuery {
  page?: number;
  size?: number;
  brand?: string;
  model?: string;
  minYear?: number;
  maxYear?: number;
  maxKm?: number;
  sort?: VehicleSort;
}

/** Marca/modelo chegam da API em caixa irregular — exibimos em Title Case. */
function normalizeNames<T extends { brandName: string; modelName: string }>(vehicle: T): T {
  return {
    ...vehicle,
    brandName: titleCase(vehicle.brandName),
    modelName: titleCase(vehicle.modelName),
  };
}

/** Listagem pública paginada (página 0-indexed na API, máx. 60 por página). */
export async function getVehicles(
  slug: string,
  query: VehicleQuery = {},
): Promise<PageResponse<VehicleSummary> | null> {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  }
  const qs = params.toString();
  const data = await fetchJson<PageResponse<VehicleSummary>>(
    `/showroom/${encodeURIComponent(slug)}/vehicles${qs ? `?${qs}` : ""}`,
  );
  return data ? { ...data, content: data.content.map(normalizeNames) } : null;
}

/** Tamanho máximo de página da API pública. */
const MAX_PAGE_SIZE = 60;
/** Teto de segurança: 50 páginas = 3.000 veículos. */
const MAX_PAGES = 50;

/** Estoque público inteiro, juntando as páginas. Página que falhar fica de fora. */
export async function getAllVehicles(slug: string, sort: VehicleSort): Promise<VehicleSummary[]> {
  const first = await getVehicles(slug, { size: MAX_PAGE_SIZE, page: 0, sort });
  if (!first) return [];
  const pages = Math.min(first.metadata.totalPages, MAX_PAGES);
  const rest = await Promise.all(
    Array.from({ length: Math.max(0, pages - 1) }, (_, i) =>
      getVehicles(slug, { size: MAX_PAGE_SIZE, page: i + 1, sort }),
    ),
  );
  return [first, ...rest].flatMap((list) => list?.content ?? []);
}

/** Marcas/modelos/anos distintos do estoque — opções dos selects de filtro. */
export async function getVehicleFacets(slug: string): Promise<VehicleFacets | null> {
  const data = await fetchJson<VehicleFacets>(
    `/showroom/${encodeURIComponent(slug)}/vehicles/facets`,
  );
  if (!data) return null;
  return {
    ...data,
    brands: data.brands.map((b) => ({
      name: titleCase(b.name),
      models: b.models.map(titleCase),
    })),
  };
}

/** Detalhe público de um veículo. null em 404. */
export async function getVehicle(
  slug: string,
  publicId: string,
): Promise<VehicleDetail | null> {
  const data = await fetchJson<VehicleDetail>(
    `/showroom/${encodeURIComponent(slug)}/vehicles/${encodeURIComponent(publicId)}`,
  );
  return data ? normalizeNames(data) : null;
}
