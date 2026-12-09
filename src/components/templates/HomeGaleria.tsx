import Link from "next/link";

import { VehiclePhoto } from "@/components/vehicle/VehiclePhoto";
import { AboutStore } from "@/components/storefront/AboutStore";
import { Differentials } from "@/components/storefront/Differentials";
import { differentialItems } from "@/lib/differentials";
import { formatCurrencyBRL, formatKm, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

import type { HomeProps } from "./types";

/** Galeria (claro, minimalista): um carro por linha, foto grande e texto fino. */
export function HomeGaleria({ storefront, total, vehicles }: HomeProps) {
  const items = differentialItems(storefront.differentials, storefront.warrantyMonths);
  const hasAbout = Boolean(storefront.about?.trim());
  const list = vehicles.slice(0, 6);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      <header className="py-16 text-center sm:py-24">
        <h1 className="text-3xl font-light tracking-tight text-balance sm:text-5xl">
          {storefront.tradeName}
        </h1>
        {total > 0 && (
          <p className="num mt-4 text-sm text-muted-foreground">
            {formatNumber(total)} {total === 1 ? "veículo em estoque" : "veículos em estoque"}
          </p>
        )}
      </header>

      {list.length > 0 ? (
        <ul className="space-y-20 sm:space-y-28">
          {list.map((v, i) => (
            <li
              key={v.publicId}
              className={cn(
                "grid grid-cols-1 items-center gap-6 lg:grid-cols-2 lg:gap-16",
                i % 2 === 1 && "lg:[&>*:first-child]:order-2",
              )}
            >
              <Link
                href={`/veiculo/${v.publicId}`}
                aria-label={v.name}
                className="block aspect-[3/2] overflow-hidden rounded-sm bg-muted"
              >
                {v.coverImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={v.coverImage}
                    alt={v.name}
                    loading={i === 0 ? "eager" : "lazy"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <VehiclePhoto seed={v.publicId} />
                )}
              </Link>
              <div className="lg:px-4">
                <h2 className="text-2xl font-light tracking-tight sm:text-3xl">{v.name}</h2>
                <p className="num mt-2 text-sm text-muted-foreground">
                  {v.modelYear} · {formatKm(v.mileage)}
                </p>
                <p className="num mt-6 text-xl font-light">{formatCurrencyBRL(v.salePrice)}</p>
                <Link
                  href={`/veiculo/${v.publicId}`}
                  className="mt-8 inline-block border-b border-foreground pb-1 text-xs font-medium tracking-[0.25em] transition-opacity hover:opacity-60"
                >
                  VER VEÍCULO
                </Link>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl border border-dashed border-border px-6 py-10 text-center text-sm text-muted-foreground">
          O estoque está sendo atualizado. Volte em breve ou fale com a loja.
        </p>
      )}

      <div className="py-20 text-center">
        <Link
          href="/estoque"
          className="border-b border-foreground pb-1 text-sm tracking-wide transition-opacity hover:opacity-60"
        >
          Ver todo o estoque
        </Link>
      </div>

      {(hasAbout || items.length > 0) && (
        <section className="mx-auto max-w-2xl space-y-10 pb-24">
          {hasAbout && <AboutStore text={storefront.about} />}
          <Differentials items={items} variant="text" />
        </section>
      )}
    </div>
  );
}
