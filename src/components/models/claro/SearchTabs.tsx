"use client";

import * as React from "react";

import Link from "next/link";

import { emptyFields, modelsFor } from "@/components/templates/stockSearchLogic";
import { SELL_INTRO } from "@/lib/requestCopy";
import { cn } from "@/lib/utils";
import { useContact } from "@/stores/contact";

import type { VehicleFacets } from "@/types/vehicle";

type Tab = "buy" | "sell" | "fin";

interface SearchTabsProps {
  facets: VehicleFacets | null;
  total: number;
  /** A loja marcou FINANCIAMENTO: mostra a aba Financiar. */
  financing: boolean;
}

const FINANCING_TEXT =
  "Preencha a ficha de financiamento e a loja entra em contato. Sujeito à análise de crédito.";

const FIELD =
  "h-[52px] w-full rounded-[10px] border border-input bg-white px-3.5 text-[15px] font-medium text-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50";
const LABEL = "flex min-w-0 flex-[1_1_180px] flex-col gap-1.5 text-[13px] font-bold text-slate-700";
const ACTION =
  "inline-flex h-[52px] flex-[0_0_auto] items-center justify-center rounded-[10px] bg-primary px-7 font-extrabold text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 max-sm:w-full";

/** Caixa de abas do topo: Comprar (busca no estoque), Vender e, se a loja financia, Financiar. */
export function ClaroSearchTabs({ facets, total, financing }: SearchTabsProps) {
  const [tab, setTab] = React.useState<Tab>("buy");
  const tabs: { id: Tab; label: React.ReactNode }[] = [
    { id: "buy", label: "Comprar" },
    {
      id: "sell",
      label: (
        <>
          Vender<span className="hidden sm:inline"> meu carro</span>
        </>
      ),
    },
    ...(financing ? [{ id: "fin" as const, label: "Financiar" }] : []),
  ];

  return (
    <div className="w-full max-w-[980px] overflow-hidden rounded-2xl bg-white text-left shadow-[0_20px_50px_rgba(15,23,42,0.10)]">
      <div role="tablist" aria-label="O que você quer fazer" className="flex border-b border-border">
        {tabs.map((t) => {
          const on = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`claro-tab-${t.id}`}
              aria-selected={on}
              aria-controls={`claro-panel-${t.id}`}
              onClick={() => setTab(t.id)}
              className={cn(
                "min-h-14 flex-1 border-b-[3px] px-2 text-[15px] font-bold outline-none focus-visible:bg-muted sm:text-base",
                on ? "border-primary text-primary" : "border-transparent text-muted-foreground",
              )}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`claro-panel-${tab}`}
        aria-labelledby={`claro-tab-${tab}`}
        className="p-5 sm:p-6"
      >
        {tab === "buy" && <BuyPanel facets={facets} total={total} />}
        {tab === "sell" && (
          <Panel text={SELL_INTRO} href="/vender" action="Vender meu carro" />
        )}
        {tab === "fin" && (
          <Panel text={FINANCING_TEXT} href="/financiamento" action="Simular financiamento" />
        )}
      </div>
    </div>
  );
}

function Panel({ text, href, action }: { text: string; href: string; action: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <p className="max-w-xl flex-[1_1_280px] text-[15px] leading-relaxed text-muted-foreground">
        {text}
      </p>
      <Link href={href} className={ACTION}>
        {action}
      </Link>
    </div>
  );
}

function BuyPanel({ facets, total }: { facets: VehicleFacets | null; total: number }) {
  const { openContact } = useContact();
  const [brand, setBrand] = React.useState("");
  const [model, setModel] = React.useState("");

  if (total === 0) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-xl flex-[1_1_280px] text-[15px] leading-relaxed text-muted-foreground">
          O estoque está sendo atualizado. Fale com a loja para saber dos próximos carros.
        </p>
        <button type="button" onClick={() => openContact()} className={ACTION}>
          Falar com a loja
        </button>
      </div>
    );
  }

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
      className="flex flex-wrap items-end gap-3.5"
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
              className={FIELD}
            >
              <option value="">Todas as marcas</option>
              {brands.map((b) => (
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
              className={FIELD}
            >
              <option value="">Todos os modelos</option>
              {models.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </label>
        </>
      )}
      {years.length > 0 && (
        <label className={LABEL}>
          Ano a partir de
          <select name="minYear" defaultValue="" className={FIELD}>
            <option value="">Qualquer ano</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </label>
      )}
      <button type="submit" className={ACTION}>
        {brands.length > 0 || years.length > 0 ? "Buscar carros" : "Ver estoque"}
      </button>
    </form>
  );
}
