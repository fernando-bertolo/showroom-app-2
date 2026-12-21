"use client";

import * as React from "react";

import { Search } from "lucide-react";

import { emptyFields, modelsFor } from "@/components/templates/stockSearchLogic";
import { cn } from "@/lib/utils";

import type { VehicleFacets } from "@/types/vehicle";

const LABEL = "flex flex-col gap-1.5 text-[13px] font-semibold text-foreground/80";
const SELECT =
  "h-[46px] w-full rounded-[10px] border border-input bg-card px-3 text-[15px] font-normal text-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50";

/**
 * Busca sobre o hero: marca, modelo e ano a partir das facetas do estoque.
 * Leva ao /estoque só com os campos preenchidos.
 */
export function HomeSearch({ facets }: { facets: VehicleFacets }) {
  const [brand, setBrand] = React.useState("");
  const [model, setModel] = React.useState("");

  const models = modelsFor(facets, brand);
  const years = facets.years;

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
      className={cn(
        "grid grid-cols-1 items-end gap-3.5 rounded-2xl bg-card p-5 shadow-[0_12px_40px_rgba(11,15,20,0.12)] sm:grid-cols-2",
        years.length > 0 ? "lg:grid-cols-4" : "lg:grid-cols-3",
      )}
    >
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
          <option value="">Todas</option>
          {facets.brands.map((b) => (
            <option key={b.name} value={b.name}>
              {b.name}
            </option>
          ))}
        </select>
      </label>

      <label className={LABEL}>
        Modelo
        <select
          name="model"
          value={model}
          onChange={(e) => setModel(e.target.value)}
          className={SELECT}
        >
          <option value="">Todos</option>
          {models.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </label>

      {years.length > 0 && (
        <label className={LABEL}>
          Ano a partir de
          <select name="minYear" defaultValue="" className={SELECT}>
            <option value="">Qualquer ano</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </label>
      )}

      <button
        type="submit"
        className="flex h-[46px] items-center justify-center gap-2 rounded-[10px] bg-[var(--moderno-night)] px-5 text-[15px] font-semibold text-white transition-opacity outline-none hover:opacity-90 focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        <Search className="size-[18px]" /> Buscar
      </button>
    </form>
  );
}
