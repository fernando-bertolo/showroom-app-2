"use client";

import Link from "next/link";

import { Heart } from "lucide-react";

import { VehiclePhoto } from "@/components/vehicle/VehiclePhoto";
import { formatCurrencyBRL, formatKm } from "@/lib/format";
import { colorLabel, fuelLabel } from "@/lib/labels";
import { cn } from "@/lib/utils";
import { useFavorites } from "@/stores/favorites";

import type { VehicleCardProps } from "../types";
import type { VehicleSummary } from "@/types/vehicle";

/** Botão de favoritar sobre a foto (mesma lógica do Padrão). */
export function PremiumFavoriteButton({ vehicle }: { vehicle: VehicleSummary }) {
  const { isFavorite, toggle } = useFavorites();
  const fav = isFavorite(vehicle.publicId);
  return (
    <button
      type="button"
      aria-label={fav ? "Remover dos favoritos" : "Favoritar"}
      aria-pressed={fav}
      onClick={(e) => {
        e.preventDefault();
        toggle(vehicle);
      }}
      className={cn(
        "absolute top-3 right-3 z-20 flex size-9 items-center justify-center rounded-full border border-border bg-background/80 text-foreground backdrop-blur-xs transition-colors hover:text-(--premium-accent)",
        fav && "border-(--premium-accent) text-(--premium-accent)",
      )}
    >
      <Heart className={cn("size-4", fav && "fill-current")} />
    </button>
  );
}

/** Foto de capa do carro, ou a ilustração quando não há foto. */
export function PremiumPhoto({ vehicle }: { vehicle: VehicleSummary }) {
  return vehicle.coverImage ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={vehicle.coverImage}
      alt={vehicle.name}
      loading="lazy"
      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
    />
  ) : (
    <VehiclePhoto seed={vehicle.publicId} />
  );
}

/** Card do modelo Premium: foto larga, título em serifa, ficha em linha e preço. */
export function VehicleCardPremium({ vehicle }: VehicleCardProps) {
  const specs = [
    { label: "Km", value: formatKm(vehicle.mileage), num: true },
    vehicle.fuelType && { label: "Combustível", value: fuelLabel(vehicle.fuelType), num: false },
  ].filter((s): s is { label: string; value: string; num: boolean } => Boolean(s));

  return (
    <article
      data-variant="premium"
      className="group @container relative flex flex-col overflow-hidden rounded-lg border border-border bg-card text-card-foreground transition-[transform,border-color] duration-200 hover:-translate-y-[3px] hover:border-primary/50 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <Link
        href={`/veiculo/${vehicle.publicId}`}
        className="absolute inset-0 z-10 rounded-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        aria-label={vehicle.name}
      />

      <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
        <PremiumPhoto vehicle={vehicle} />
        <PremiumFavoriteButton vehicle={vehicle} />
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5 sm:p-[22px]">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-display text-[21px] leading-tight font-semibold">
              {vehicle.brandName} {vehicle.modelName}
            </h3>
            {(vehicle.versionName || vehicle.color) && (
              <p className="mt-1 text-sm text-muted-foreground">
                {[vehicle.versionName, vehicle.color ? colorLabel(vehicle.color) : null]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            )}
          </div>
          <span className="num text-sm whitespace-nowrap text-muted-foreground">
            {vehicle.manufacturerYear}/{vehicle.modelYear}
          </span>
        </div>

        <dl className="grid grid-cols-2 gap-3 border-y border-border py-3.5">
          {specs.map((s) => (
            <div key={s.label}>
              <dt className="text-[11px] tracking-[0.08em] text-muted-foreground uppercase">
                {s.label}
              </dt>
              <dd className={cn("mt-0.5 text-[15px] font-medium", s.num && "num")}>{s.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <span className="num text-[22px] font-semibold @xs:text-2xl">
            {formatCurrencyBRL(vehicle.salePrice)}
          </span>
          <span aria-hidden="true" className="hidden text-[13px] font-semibold @xs:inline tracking-[0.08em] text-(--premium-accent) uppercase">
            Ver veículo →
          </span>
        </div>
      </div>
    </article>
  );
}

/** Card enxuto dos destaques da página inicial: foto, nome, versão e ano, preço. */
export function VehicleCardPremiumCompact({
  vehicle,
  badge,
}: VehicleCardProps & { badge?: string }) {
  return (
    <article
      data-variant="premium"
      className="group relative flex flex-col gap-3.5 transition-transform duration-200 hover:-translate-y-[3px] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <Link
        href={`/veiculo/${vehicle.publicId}`}
        className="absolute inset-0 z-10 rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        aria-label={vehicle.name}
      />
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-md bg-muted">
        <PremiumPhoto vehicle={vehicle} />
        {badge && (
          <span className="absolute top-3 left-3 rounded-sm bg-primary px-2.5 py-1 text-[11px] font-semibold tracking-[0.1em] text-primary-foreground uppercase">
            {badge}
          </span>
        )}
        <PremiumFavoriteButton vehicle={vehicle} />
      </div>
      <div>
        <h3 className="font-display text-lg leading-tight font-semibold sm:text-xl">
          {vehicle.brandName} {vehicle.modelName}
        </h3>
        <p className="num mt-1 text-sm text-muted-foreground">
          {[
            vehicle.versionName,
            `${vehicle.manufacturerYear}/${vehicle.modelYear}`,
            formatKm(vehicle.mileage),
            vehicle.fuelType ? fuelLabel(vehicle.fuelType) : null,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </div>
      <div className="mt-auto">
        <p className="text-xs tracking-[0.08em] text-muted-foreground uppercase sm:text-[13px]">Preço</p>
        <p className="num mt-0.5 text-lg font-semibold sm:text-[22px]">
          {formatCurrencyBRL(vehicle.salePrice)}
        </p>
      </div>
    </article>
  );
}
