"use client";

import * as React from "react";

import { Search } from "lucide-react";

import { emptyFields, modelsFor } from "@/components/templates/stockSearchLogic";
import { cn } from "@/lib/utils";

import { BUTTON_SOLID } from "./styles";

import type { VehicleFacets } from "@/types/vehicle";

const LABEL =
  "flex min-w-0 flex-[1_1_180px] flex-col gap-1.5 text-[11px] tracking-[0.1em] text-muted-foreground uppercase";
const SELECT =
  "h-[46px] w-full rounded-md border border-input bg-card px-3 text-[15px] tracking-normal text-foreground normal-case outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50";

const SORTS = [
  { value: "", label: "Menor preço" },
  { value: "price_desc", label: "Maior preço" },
  { value: "year_desc", label: "Mais novos" },
  { value: "km_asc", label: "Menor km" },
] as const;

/**
 * Busca da página inicial: marca e modelo (das facetas do estoque) e ordenação.
 * Leva ao /estoque só com os filtros preenchidos.
 */
export function PremiumStockSearch({ facets }: { facets: VehicleFacets | null }) {
  const [brand, setBrand] = React.useState("");
  const [model, setModel] = React.useState("");
  const brands = facets?.brands ?? [];
  const models = modelsFor(facets, brand);

  // Campos vazios não vão na URL: desabilita só durante o envio.
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    const selects = Array.from(e.currentTarget.elements).filter(
      (el): el is HTMLSelectElement => el instanceof HTMLSelectElement && el.name !== "",
    );
    const names = emptyFields(Object.fromEntries(selects.map((el) => [el.name, el.value])));
    const empty = selects.filter((el) => names.includes(el.name));
    empty.forEach((el) => (el.disabled = true));
    window.setTimeout(() => empty.forEach((el) => (el.disabled = false)), 0);
  };

  return (
    <form
      action="/estoque"
      method="get"
      onSubmit={onSubmit}
      className="flex flex-wrap items-end gap-4 rounded-lg border border-border bg-card p-5"
    >
      {brands.length > 0 && (
        <>
          <label className={LABEL}>
            Marca
            <select
              name="brand"
              value={brand}
              onChange={(e) => {
                setBrand(e.target.value);
                setModel("");
              }}
              className={SELECT}
            >
              <option value="">Todas as marcas</option>
              {brands.map((b) => (
                <option key={b.name} value={b.name}>
                  {b.name}
                </option>
              ))}
            </select>
          </label>
          {models.length > 0 && (
            <label className={LABEL}>
              Modelo
              <select
                name="model"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className={SELECT}
              >
                <option value="">Todos os modelos</option>
                {models.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </label>
          )}
        </>
      )}
      <label className={LABEL}>
        Ordenar
        <select name="sort" defaultValue="" className={SELECT}>
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </label>
      <button type="submit" className={cn(BUTTON_SOLID, "h-[46px] flex-[1_1_140px] sm:flex-none")}>
        <Search /> Buscar
      </button>
    </form>
  );
}
