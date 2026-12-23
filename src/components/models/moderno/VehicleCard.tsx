"use client";

import Link from "next/link";

import { ArrowRight, Heart } from "lucide-react";

import { VehiclePhoto } from "@/components/vehicle/VehiclePhoto";
import { formatCurrencyBRL, formatKm } from "@/lib/format";
import { fuelLabel } from "@/lib/labels";
import { cn } from "@/lib/utils";
import { useFavorites } from "@/stores/favorites";

import type { VehicleCardProps } from "../types";

const CHIP = "rounded-full bg-muted px-2.5 py-1 whitespace-nowrap";

/** Card do modelo Moderno: foto 4:3, título em Space Grotesk, chips e preço com divisória. */
export function VehicleCardModerno({ vehicle }: VehicleCardProps) {
  const { isFavorite, toggle } = useFavorites();
  const fav = isFavorite(vehicle.publicId);

  return (
    <article
      data-variant="moderno"
      className="group relative flex flex-col overflow-hidden rounded-[14px] border border-border bg-card text-card-foreground transition-shadow duration-200 hover:shadow-[0_10px_30px_rgba(11,15,20,0.10)] motion-reduce:transition-none"
    >
      <Link
        href={`/veiculo/${vehicle.publicId}`}
        className="absolute inset-0 z-10 rounded-[14px] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        aria-label={vehicle.name}
      />

      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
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
            "absolute top-3 right-3 z-20 flex size-9 items-center justify-center rounded-full bg-white/90 text-foreground/75 shadow-xs backdrop-blur-xs transition-colors hover:text-foreground",
            fav && "text-destructive hover:text-destructive",
          )}
        >
          <Heart className={cn("size-4", fav && "fill-current")} />
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-3 px-5 pt-[18px] pb-5">
        <div>
          <h3 className="font-display text-[19px] leading-tight font-semibold">
            {vehicle.brandName} {vehicle.modelName}
          </h3>
          {vehicle.versionName && (
            <p className="mt-0.5 text-sm text-muted-foreground">{vehicle.versionName}</p>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5 text-[13px] text-foreground/80">
          <span className={cn(CHIP, "num")}>
            {vehicle.manufacturerYear}/{vehicle.modelYear}
          </span>
          <span className={cn(CHIP, "num")}>{formatKm(vehicle.mileage)}</span>
          {vehicle.fuelType && <span className={CHIP}>{fuelLabel(vehicle.fuelType)}</span>}
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-border/70 pt-3.5">
          <span className="num font-display text-[22px] font-bold whitespace-nowrap">
            {formatCurrencyBRL(vehicle.salePrice)}
          </span>
          <span className="inline-flex items-center gap-1 text-sm font-semibold whitespace-nowrap text-[var(--moderno-ink)]">
            Ver detalhes <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </article>
  );
}
