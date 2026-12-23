import Link from "next/link";

import { AboutStore } from "@/components/storefront/AboutStore";
import { differentialItems } from "@/lib/differentials";
import { formatNumber } from "@/lib/format";
import { SELL_INTRO } from "@/lib/requestCopy";
import { cn } from "@/lib/utils";

import { ClaroSearchTabs } from "./SearchTabs";
import { VehicleCardClaro } from "./VehicleCard";

import type { HomeProps } from "@/components/templates/types";
import type { VehicleSummary } from "@/types/vehicle";

const CONTAINER = "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8";
const H2_SM = "font-display text-2xl font-extrabold tracking-tight sm:text-[26px]";
const H2 = "font-display text-[28px] leading-tight font-extrabold tracking-[-0.01em] sm:text-[32px]";

/** Carros da seção "Destaques"; o resto vai para "Mais carros no estoque". */
export const CLARO_FIRST_ROW = 4;

const STEPS = [
  {
    title: "Escolha online",
    body: "Veja fotos, ano, quilometragem e preço de cada carro sem sair de casa.",
  },
  {
    title: "Fale com a loja",
    body: "Tire suas dúvidas e combine uma visita pelos contatos da loja.",
  },
  {
    title: "Feche negócio",
    body: "Combine os detalhes da compra direto com a loja.",
  },
];

function heroTitle(total: number): string {
  if (total > 1) return `Encontre o seu carro entre ${formatNumber(total)} veículos em estoque.`;
  if (total === 1) return "Encontre o seu carro no nosso estoque.";
  return "Encontre o seu próximo carro aqui.";
}

export function HomeClaro({ storefront, total, vehicles, facets }: HomeProps) {
  const items = differentialItems(storefront.differentials, storefront.warrantyMonths);
  const financing = items.some((i) => i.code === "FINANCIAMENTO");
  const hasAbout = Boolean(storefront.about?.trim());
  const brands = facets?.brands ?? [];
  const hasCars = vehicles.length > 0;
  const firstRow = vehicles.slice(0, CLARO_FIRST_ROW);
  const offers = vehicles.slice(CLARO_FIRST_ROW);
  const seeAll = (
    <Link
      href="/estoque"
      className="font-display font-bold text-primary underline-offset-4 hover:underline"
    >
      {total > 1 ? `Ver todos os ${formatNumber(total)} carros →` : "Ver o estoque →"}
    </Link>
  );

  return (
    <div className="font-display">
      {/* Topo: título com o total + abas Comprar / Vender / Financiar */}
      <section className="bg-muted">
        <div
          className={cn(
            CONTAINER,
            "flex flex-col items-center gap-7 pt-12 pb-12 text-center sm:pt-16 sm:pb-14",
          )}
        >
          <h1 className="max-w-[820px] text-[34px] leading-[1.08] font-extrabold tracking-[-0.02em] text-balance sm:text-[44px] lg:text-[52px]">
            {heroTitle(total)}
          </h1>
          <p className="max-w-[600px] text-base leading-relaxed text-pretty text-muted-foreground sm:text-lg">
            {total > 0
              ? "Veja fotos, ano, quilometragem e preço de cada carro e fale direto com a loja."
              : "Conte o que você procura e fale direto com a loja."}
          </p>
          <ClaroSearchTabs facets={facets} total={total} financing={financing} />
        </div>
      </section>

      {/* Busque por marca: marcas do estoque (facets) */}
      {brands.length > 0 && (
        <section data-section="marcas" className={cn(CONTAINER, "pt-14 pb-6")}>
          <h2 className={cn(H2_SM, "mb-[18px]")}>Busque por marca</h2>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(110px,1fr))] gap-3">
            {brands.map((b) => (
              <Link
                key={b.name}
                href={`/estoque?brand=${encodeURIComponent(b.name)}`}
                className="flex min-h-14 items-center justify-center rounded-[10px] border border-border bg-white px-3 text-center text-[15px] font-bold text-foreground transition-colors outline-none hover:border-primary hover:text-primary focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                {b.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Destaques: os primeiros carros da lista */}
      {hasCars && (
        <section
          data-section="mais-procurados"
          className={cn(CONTAINER, brands.length > 0 ? "py-8" : "pt-14 pb-8")}
        >
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <h2 className={H2_SM}>Destaques</h2>
            {offers.length === 0 && seeAll}
          </div>
          <CarGrid vehicles={firstRow} className="sm:grid-cols-2 lg:grid-cols-4" />
        </section>
      )}

      {/* Mais carros: o restante, em cards horizontais */}
      {offers.length > 0 && (
        <section data-section="ofertas" className={cn(CONTAINER, "pt-8 pb-16")}>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <h2 className={H2}>Mais carros no estoque</h2>
            {seeAll}
          </div>
          <CarGrid
            vehicles={offers}
            className="grid-cols-[repeat(auto-fill,minmax(min(500px,100%),1fr))]"
          />
        </section>
      )}

      {/* Comprar aqui é simples: passos genéricos (só com carros no estoque) */}
      {hasCars && (
      <section className={cn("bg-muted", hasCars && offers.length === 0 && "mt-8")}>
        <div className={cn(CONTAINER, "flex flex-col gap-8 py-16")}>
          <h2 className={H2}>Comprar aqui é simples</h2>
          <ol className="grid grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-8">
            {STEPS.map((step, i) => (
              <li key={step.title} className="flex flex-col gap-2.5">
                <span
                  aria-hidden
                  className="flex size-11 items-center justify-center rounded-full bg-primary text-lg font-extrabold text-primary-foreground"
                >
                  {i + 1}
                </span>
                <h3 className="text-xl font-extrabold">{step.title}</h3>
                <p className="text-[15px] leading-relaxed text-muted-foreground">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      )}

      {/* Sobre a loja e diferenciais: só o que a loja preencheu */}
      {(hasAbout || items.length > 0) && (
        <section data-section="sobre" className={cn(CONTAINER, "pt-16")}>
          <div
            className={cn(
              "grid grid-cols-1 gap-10",
              hasAbout && items.length > 0 && "lg:grid-cols-2 lg:gap-16",
            )}
          >
            {hasAbout && (
              <AboutStore
                text={storefront.about}
                className="[&_h2]:font-extrabold [&>div]:text-[15px]"
              />
            )}
            {items.length > 0 && (
              <div>
                {!hasAbout && <h2 className={cn(H2_SM, "mb-6")}>Diferenciais da loja</h2>}
                <ul
                  className={cn(
                    "grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2",
                    !hasAbout && "lg:grid-cols-3",
                  )}
                >
                  {items.map((item) => (
                    <li key={item.code} className="flex gap-3.5">
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-muted text-primary">
                        <item.icon className="size-5" aria-hidden />
                      </span>
                      <div>
                        <h3 className="font-extrabold">{item.title}</h3>
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                          {item.body}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Vender (sempre) e financiar (só com FINANCIAMENTO) */}
      <section
        id="vender"
        className={cn(
          CONTAINER,
          "grid grid-cols-[repeat(auto-fit,minmax(min(340px,100%),1fr))] gap-6 pt-16",
        )}
      >
        <div className="flex flex-col gap-3.5 rounded-2xl bg-primary p-7 text-primary-foreground sm:p-10">
          <h2 className="text-2xl leading-tight font-extrabold sm:text-[30px]">
            Venda seu carro para a loja
          </h2>
          <p className="text-base leading-relaxed text-primary-foreground/85">{SELL_INTRO}</p>
          <Link
            href="/vender"
            className="self-start rounded-[10px] bg-white px-[22px] py-3.5 font-extrabold text-primary transition-opacity outline-none hover:opacity-90 focus-visible:ring-[3px] focus-visible:ring-white/60"
          >
            Quero vender
          </Link>
        </div>
        {financing && (
          <div
            data-section="financiamento"
            className="flex flex-col gap-3.5 rounded-2xl border border-border p-7 sm:p-10"
          >
            <h2 className="text-2xl leading-tight font-extrabold sm:text-[30px]">
              Financie o seu carro
            </h2>
            <p className="text-base leading-relaxed text-muted-foreground">
              Escolha o carro, preencha a ficha e a loja entra em contato. Sujeito à análise de
              crédito.
            </p>
            <Link
              href="/financiamento"
              className="self-start rounded-[10px] bg-foreground px-[22px] py-3.5 font-extrabold text-background transition-opacity outline-none hover:opacity-90 focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              Simular financiamento
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}

function CarGrid({ vehicles, className }: { vehicles: VehicleSummary[]; className?: string }) {
  return (
    <div className={cn("grid grid-cols-1 gap-5", className)}>
      {vehicles.map((v) => (
        <VehicleCardClaro key={v.publicId} vehicle={v} />
      ))}
    </div>
  );
}
