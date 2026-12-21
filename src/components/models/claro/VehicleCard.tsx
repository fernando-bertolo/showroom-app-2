"use client";

import Link from "next/link";

import { Heart } from "lucide-react";

import { VehiclePhoto } from "@/components/vehicle/VehiclePhoto";
import { formatCurrencyBRL, formatKm } from "@/lib/format";
import { fuelLabel } from "@/lib/labels";
import { cn } from "@/lib/utils";
import { useFavorites } from "@/stores/favorites";

import type { VehicleCardProps } from "../types";

const CHIP = "rounded-md bg-muted px-2.5 py-1";

/**
 * Card do modelo Claro: foto ao lado das informações quando cabe (≥ ~480px),
 * foto em cima quando a coluna é estreita (estoque, celular).
 */
export function VehicleCardClaro({ vehicle }: VehicleCardProps) {
  const { isFavorite, toggle } = useFavorites();
  const fav = isFavorite(vehicle.publicId);

  return (
    <article
      data-variant="claro"
      className="group relative flex flex-wrap overflow-hidden rounded-xl border border-border bg-card font-display text-card-foreground transition-transform duration-200 hover:-translate-y-[3px] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <Link
        href={`/veiculo/${vehicle.publicId}`}
        className="absolute inset-0 z-10 rounded-xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        aria-label={vehicle.name}
      />

      <div className="relative min-h-[190px] flex-[1_1_220px] overflow-hidden bg-border">
        {vehicle.coverImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={vehicle.coverImage}
            alt={vehicle.name}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <VehiclePhoto seed={vehicle.publicId} className="absolute inset-0" />
        )}

        <button
          type="button"
          aria-label={fav ? "Remover dos favoritos" : "Favoritar"}
          onClick={(e) => {
            e.preventDefault();
            toggle(vehicle);
          }}
          className={cn(
            "absolute top-3 right-3 z-20 flex size-9 items-center justify-center rounded-full bg-white/95 text-slate-600 shadow-sm transition-colors outline-none hover:text-slate-900 focus-visible:ring-[3px] focus-visible:ring-ring/50",
            fav && "text-destructive hover:text-destructive",
          )}
        >
          <Heart className={cn("size-4", fav && "fill-current")} />
        </button>
      </div>

      <div className="flex min-w-0 flex-[1_1_260px] flex-col gap-2.5 px-5 py-[18px]">
        <div>
          <h3 className="text-lg leading-snug font-extrabold">
            {vehicle.brandName} {vehicle.modelName}
          </h3>
          {vehicle.versionName && (
            <p className="mt-0.5 text-sm text-muted-foreground">{vehicle.versionName}</p>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5 text-[13px] text-slate-700">
          <span className={`num ${CHIP}`}>
            {vehicle.manufacturerYear}/{vehicle.modelYear}
          </span>
          <span className={`num ${CHIP}`}>{formatKm(vehicle.mileage)}</span>
          {vehicle.fuelType && <span className={CHIP}>{fuelLabel(vehicle.fuelType)}</span>}
        </div>

        <div className="mt-auto flex items-end justify-between gap-2 pt-1">
          <p className="num text-2xl font-extrabold tracking-tight">
            {formatCurrencyBRL(vehicle.salePrice)}
          </p>
          <span aria-hidden className="pb-1 text-sm font-bold text-primary">
            Ver →
          </span>
        </div>
      </div>
    </article>
  );
}
