"use client";

import Link from "next/link";

import { Heart } from "lucide-react";

import { VehiclePhoto } from "@/components/vehicle/VehiclePhoto";
import { formatCurrencyBRL, formatKm } from "@/lib/format";
import { fuelLabel } from "@/lib/labels";
import { cn } from "@/lib/utils";
import { useFavorites } from "@/stores/favorites";

import type { VehicleCardProps } from "../types";

/** Card do Impacto: foto quadrada, nome em caixa alta e preço grande, sem moldura. */
export function VehicleCardImpacto({ vehicle }: VehicleCardProps) {
  const { isFavorite, toggle } = useFavorites();
  const fav = isFavorite(vehicle.publicId);
  const details = [
    vehicle.versionName,
    `${vehicle.manufacturerYear}/${vehicle.modelYear}`,
    formatKm(vehicle.mileage),
    vehicle.fuelType ? fuelLabel(vehicle.fuelType) : null,
  ].filter(Boolean);

  return (
    <article
      data-variant="impacto"
      className="group relative flex flex-col gap-3 transition-transform duration-200 hover:-translate-y-[3px] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <Link
        href={`/veiculo/${vehicle.publicId}`}
        className="absolute inset-0 z-10 rounded-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        aria-label={vehicle.name}
      />

      <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-accent">
        {vehicle.coverImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={vehicle.coverImage}
            alt={vehicle.name}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <VehiclePhoto seed={vehicle.publicId} />
        )}

        <button
          type="button"
          aria-label={fav ? "Remover dos favoritos" : "Favoritar"}
          onClick={(e) => {
            e.preventDefault();
            toggle(vehicle);
          }}
          className={cn(
            "absolute top-3 right-3 z-20 flex size-10 items-center justify-center rounded-full bg-background/90 text-foreground shadow-xs transition-colors hover:text-primary",
            fav && "text-primary",
          )}
        >
          <Heart className={cn("size-[18px]", fav && "fill-current")} />
        </button>
      </div>

      <div>
        <h3 className="font-display text-base leading-tight sm:text-lg font-extrabold tracking-[0.01em] uppercase">
          {vehicle.brandName} {vehicle.modelName}
        </h3>
        <p className="num mt-0.5 text-[13px] text-muted-foreground sm:text-sm">{details.join(" · ")}</p>
      </div>

      <p className="font-display num mt-auto text-lg font-extrabold sm:text-xl">{formatCurrencyBRL(vehicle.salePrice)}</p>
    </article>
  );
}
