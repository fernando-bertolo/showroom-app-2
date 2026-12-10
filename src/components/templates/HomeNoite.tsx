import Link from "next/link";

import { ArrowRight, Gauge, MessageCircle } from "lucide-react";

import { AboutStore } from "@/components/storefront/AboutStore";
import { Differentials } from "@/components/storefront/Differentials";
import { VehicleCard } from "@/components/vehicle/VehicleCard";
import { Button } from "@/design-system/primitives/button";
import { differentialItems } from "@/lib/differentials";
import { formatCurrencyBRL, formatKm, waHref } from "@/lib/format";

import type { HomeProps } from "./types";

/** Noite (escuro): carro em destaque ocupando a tela, grade, diferenciais discretos e Sobre. */
export function HomeNoite({ storefront, total, vehicles }: HomeProps) {
  const items = differentialItems(storefront.differentials, storefront.warrantyMonths);
  const hasAbout = Boolean(storefront.about?.trim());
  const featured = vehicles.find((v) => v.coverImage) ?? null;
  const rest = featured ? vehicles.filter((v) => v.publicId !== featured.publicId) : vehicles;
  const backdrop = featured?.coverImage ?? storefront.bannerUrl ?? null;

  return (
    <div className="bg-background text-foreground">
      <section
        {...(featured ? { "data-noite-featured": "" } : {})}
        className="relative flex min-h-[calc(100svh-4rem)] flex-col justify-end overflow-hidden bg-black text-white"
      >
        {backdrop && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={backdrop}
            alt={featured ? featured.name : storefront.tradeName}
            className="absolute inset-0 h-full w-full object-cover opacity-80"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/10" />

        <div className="relative mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 pt-32 pb-8 sm:px-6 lg:px-8">
          {featured ? (
            <div className="max-w-xl">
              <span className="text-xs font-semibold uppercase tracking-[0.25em] text-white/70">
                Em destaque
              </span>
              <h1 className="mt-3 text-4xl font-bold leading-tight tracking-tight text-balance sm:text-5xl">
                {featured.name}
              </h1>
              <p className="num mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-white/80">
                <span>
                  {featured.manufacturerYear}/{featured.modelYear}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Gauge className="size-4" /> {formatKm(featured.mileage)}
                </span>
              </p>
              <p className="num mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
                {formatCurrencyBRL(featured.salePrice)}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button size="lg" asChild>
                  <Link href={`/veiculo/${featured.publicId}`}>
                    Ver veículo <ArrowRight />
                  </Link>
                </Button>
                {storefront.whatsapp && (
                  <Button
                    size="lg"
                    variant="outline"
                    asChild
                    className="border-white/35 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                  >
                    <a
                      href={waHref(storefront.whatsapp, `Olá! Tenho interesse no ${featured.name}.`)}
                      target="_blank"
                      rel="noreferrer"
                      data-vehicle-id={featured.publicId}
                    >
                      <MessageCircle /> WhatsApp
                    </a>
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <h1 className="max-w-3xl text-3xl font-bold tracking-tight text-balance sm:text-5xl">
              {storefront.tradeName}
            </h1>
          )}

          {featured && (
            <p className="text-center text-xs font-medium uppercase tracking-[0.4em] text-white/70 sm:text-sm">
              {storefront.tradeName}
            </p>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Estoque</h2>
          <Button variant="outline" asChild>
            <Link href="/estoque">
              Ver todo o estoque{total > 0 ? ` (${total})` : ""}
              <ArrowRight />
            </Link>
          </Button>
        </div>
        {rest.length > 0 ? (
          <div
            data-noite-grid=""
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {rest.map((v) => (
              <VehicleCard key={v.publicId} vehicle={v} />
            ))}
          </div>
        ) : vehicles.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border bg-card/50 px-6 py-10 text-center text-sm text-muted-foreground">
            O estoque está sendo atualizado. Volte em breve ou fale com a loja.
          </p>
        ) : total > 1 ? (
          <p className="text-center text-sm text-muted-foreground">
            Veja os demais carros no estoque completo.
          </p>
        ) : null}
      </section>

      {items.length > 0 && (
        <div className="border-y border-border py-6">
          <Differentials items={items} variant="line" className="justify-center px-4" />
        </div>
      )}

      {hasAbout && (
        <section className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
          <AboutStore text={storefront.about} />
        </section>
      )}
    </div>
  );
}
