import Link from "next/link";

import { ArrowRight, Car, MapPin } from "lucide-react";

import { HomeHero } from "@/components/landing/Carousel";
import { AboutStore } from "@/components/storefront/AboutStore";
import { Differentials } from "@/components/storefront/Differentials";
import { VehicleCard } from "@/components/vehicle/VehicleCard";
import { Button } from "@/design-system/primitives/button";
import { differentialItems } from "@/lib/differentials";
import { formatNumber } from "@/lib/format";

import type { HomeProps } from "./types";

export function HomePadrao({ storefront, total, vehicles }: HomeProps) {
  const items = differentialItems(storefront.differentials, storefront.warrantyMonths);
  const hasAbout = Boolean(storefront.about?.trim());
  const stripItems = items.slice(0, 3);
  const actions = (
    <div className="flex flex-wrap gap-3">
      <Button asChild>
        <Link href="/estoque">Conheça o estoque</Link>
      </Button>
      <Button variant="outline" asChild>
        <Link href="/onde-estamos">
          <MapPin /> Como chegar
        </Link>
      </Button>
    </div>
  );

  return (
    <div>
      <HomeHero bannerUrl={storefront.bannerUrl ?? null} tradeName={storefront.tradeName} />

      {/* Faixa: número de carros (se houver) + até 3 diferenciais */}
      {(total > 0 || stripItems.length > 0) && (
        <div data-home-strip="" className="bg-primary text-primary-foreground">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-4 gap-y-6 px-4 py-8 sm:px-6 lg:grid-cols-4 lg:gap-x-10 lg:px-8">
            {total > 0 && (
              <div className="flex flex-col items-start gap-2.5 sm:flex-row sm:items-center sm:gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/15 sm:size-12 sm:rounded-2xl">
                  <Car className="size-5" />
                </span>
                <div>
                  <div className="num text-lg font-bold tracking-tight sm:text-2xl">
                    {formatNumber(total)}
                  </div>
                  <div className="text-xs text-primary-foreground/80 sm:text-sm">
                    {total === 1 ? "veículo em estoque" : "veículos em estoque"}
                  </div>
                </div>
              </div>
            )}
            {stripItems.map((item) => (
              <div
                key={item.code}
                className="flex flex-col items-start gap-2.5 sm:flex-row sm:items-center sm:gap-3"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/15 sm:size-12 sm:rounded-2xl">
                  <item.icon className="size-5" />
                </span>
                <div className="text-lg font-bold tracking-tight sm:text-2xl">{item.title}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sobre a loja e diferenciais: só o que a loja preencheu */}
      {(hasAbout || items.length > 0) && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div
            className={
              hasAbout && items.length > 0
                ? "grid grid-cols-1 gap-12 lg:grid-cols-2 lg:items-center"
                : "mx-auto max-w-3xl"
            }
          >
            {hasAbout && (
              <div>
                <AboutStore text={storefront.about} />
                <div className="mt-6">{actions}</div>
              </div>
            )}
            <Differentials items={items} variant="cards" />
          </div>
        </section>
      )}

      {/* Sem "Sobre a loja", os atalhos continuam visíveis numa linha discreta */}
      {!hasAbout && (
        <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">{actions}</div>
      )}

      {/* Em destaque */}
      <section className="bg-sidebar">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                Em destaque
              </span>
              <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
                Veículos selecionados
              </h2>
            </div>
            <Button variant="outline" asChild>
              <Link href="/estoque">
                {total > 1 ? `Ver todos os ${formatNumber(total)} disponíveis` : "Ver o estoque"}
                <ArrowRight />
              </Link>
            </Button>
          </div>
          {vehicles.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {vehicles.map((v) => (
                <VehicleCard key={v.publicId} vehicle={v} />
              ))}
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-border bg-card/50 px-6 py-10 text-center text-sm text-muted-foreground">
              O estoque está sendo atualizado. Volte em breve ou fale com a loja.
            </p>
          )}
        </div>
      </section>

      {/* Vender ou trocar */}
      <section className="bg-foreground text-background">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-4 py-14 sm:px-6 lg:px-8">
          <div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Quer vender ou trocar seu carro?
            </h2>
            <p className="mt-2 text-background/70">Conte sobre o seu carro e a loja responde.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              size="lg"
              asChild
              className="bg-background text-foreground hover:bg-background/90"
            >
              <Link href="/vender">
                <Car /> Vender meu carro
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              asChild
              className="border-background/35 bg-transparent text-background hover:bg-background/10 hover:text-background"
            >
              <Link href="/estoque">Ver estoque</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
