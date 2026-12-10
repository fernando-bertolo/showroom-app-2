import Link from "next/link";

import { ArrowRight, Car } from "lucide-react";

import { AboutStore } from "@/components/storefront/AboutStore";
import { Differentials } from "@/components/storefront/Differentials";
import { VehicleCard } from "@/components/vehicle/VehicleCard";
import { Button } from "@/design-system/primitives/button";
import { differentialItems } from "@/lib/differentials";
import { formatNumber } from "@/lib/format";

import { StockSearch } from "./StockSearch";

import type { HomeProps } from "./types";

/** Loja (claro, foco em busca): busca no topo, selos, grade, vender ou trocar e Sobre. */
export function HomeLoja({ storefront, total, vehicles, facets }: HomeProps) {
  const items = differentialItems(storefront.differentials, storefront.warrantyMonths);
  const acceptsTrade = items.some((i) => i.code === "ACEITA_TROCA");
  const hasAbout = Boolean(storefront.about?.trim());
  const list = vehicles.slice(0, 6);

  return (
    <div>
      <section className="border-b border-border bg-sidebar">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <h1 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            Nosso estoque
          </h1>
          {total > 0 && (
            <p className="num mt-2 text-muted-foreground">
              {formatNumber(total)} {total === 1 ? "veículo disponível" : "veículos disponíveis"}
            </p>
          )}
          <div className="mt-6 max-w-4xl">
            <StockSearch facets={facets} />
          </div>
          <Differentials items={items} variant="badges" className="mt-6" />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-2xl font-bold tracking-tight">Veículos em destaque</h2>
          <Button variant="outline" asChild>
            <Link href="/estoque">
              Ver todo o estoque <ArrowRight />
            </Link>
          </Button>
        </div>
        {list.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
            {list.map((v) => (
              <VehicleCard key={v.publicId} vehicle={v} />
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-border bg-card/50 px-6 py-10 text-center text-sm text-muted-foreground">
            O estoque está sendo atualizado. Volte em breve ou fale com a loja.
          </p>
        )}
      </section>

      <section className="bg-foreground text-background">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-4 py-14 sm:px-6 lg:px-8">
          <div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {acceptsTrade ? "Quer vender ou trocar o seu?" : "Quer vender o seu carro?"}
            </h2>
            <p className="mt-2 text-background/70">Conte sobre o seu carro e a loja responde.</p>
          </div>
          <Button
            size="lg"
            asChild
            className="bg-background text-foreground hover:bg-background/90"
          >
            <Link href="/vender">
              <Car /> Vender meu carro
            </Link>
          </Button>
        </div>
      </section>

      {hasAbout && (
        <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
          <AboutStore text={storefront.about} />
        </section>
      )}
    </div>
  );
}
