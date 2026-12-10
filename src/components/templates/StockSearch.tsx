"use client";

import * as React from "react";

import { Search } from "lucide-react";

import { Button } from "@/design-system/primitives/button";

import { emptyFields, modelsFor } from "./stockSearchLogic";

import type { VehicleFacets } from "@/types/vehicle";

const SELECT_CLASS =
  "h-11 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50";

/** Busca por marca, modelo e ano mínimo; leva ao /estoque com os filtros que ele entende. */
export function StockSearch({ facets }: { facets: VehicleFacets | null }) {
  const [brand, setBrand] = React.useState("");
  const [model, setModel] = React.useState("");

  const brands = facets?.brands ?? [];
  const years = facets?.years ?? [];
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
      className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto]"
    >
      <label className="sr-only" htmlFor="ss-brand">
        Marca
      </label>
      <select
        id="ss-brand"
        name="brand"
        value={brand}
        onChange={(e) => {
          setBrand(e.target.value);
          setModel("");
        }}
        className={SELECT_CLASS}
      >
        <option value="">Todas as marcas</option>
        {brands.map((b) => (
          <option key={b.name} value={b.name}>
            {b.name}
          </option>
        ))}
      </select>

      <label className="sr-only" htmlFor="ss-model">
        Modelo
      </label>
      <select
        id="ss-model"
        name="model"
        value={model}
        onChange={(e) => setModel(e.target.value)}
        className={SELECT_CLASS}
      >
        <option value="">Todos os modelos</option>
        {models.map((m) => (
          <option key={m} value={m}>
            {m}
          </option>
        ))}
      </select>

      <label className="sr-only" htmlFor="ss-year">
        Ano mínimo
      </label>
      <select id="ss-year" name="minYear" defaultValue="" className={SELECT_CLASS}>
        <option value="">Qualquer ano</option>
        {years.map((y) => (
          <option key={y} value={y}>
            {`A partir de ${y}`}
          </option>
        ))}
      </select>

      <Button type="submit" size="lg" className="h-11">
        <Search /> Buscar
      </Button>
    </form>
  );
}
