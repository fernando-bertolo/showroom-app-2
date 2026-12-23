import Link from "next/link";

import { MessageCircle, Truck } from "lucide-react";

import { differentialItems } from "@/lib/differentials";
import { formatCurrencyBRL, formatNumber } from "@/lib/format";
import { placeLabel, storefrontPlace } from "@/lib/seo";
import { cn } from "@/lib/utils";

import { PremiumContactButton } from "./ContactButton";
import { PremiumStockSearch } from "./StockSearch";
import {
  BUTTON_GOLD_OUTLINE,
  BUTTON_LIGHT_OUTLINE,
  BUTTON_SOLID,
  CONTAINER,
  EYEBROW,
} from "./styles";
import { VehicleCardPremium, VehicleCardPremiumCompact } from "./VehicleCard";

import type { HomeProps } from "@/components/templates/types";
import type { VehicleSummary } from "@/types/vehicle";

/** Quantos carros vão na faixa "Destaques"; o resto vai em "Nossos veículos". */
const NEWS = 4;

const H2 = "font-display text-3xl leading-tight font-semibold sm:text-[40px]";

function vehiclesLabel(total: number): string {
  return total === 1 ? "veículo disponível" : "veículos disponíveis";
}

/** Topo: banner da loja; sem banner, a foto do carro em destaque (o primeiro); sem foto, gradiente. */
function PremiumHero({
  tradeName,
  place,
  bannerUrl,
  featured,
  total,
}: {
  tradeName: string;
  place: string | null;
  bannerUrl: string | null;
  featured: VehicleSummary | undefined;
  total: number;
}) {
  const featuredPhoto = !bannerUrl ? (featured?.coverImage ?? null) : null;
  const photo = bannerUrl ?? featuredPhoto;

  return (
    <section
      data-premium-hero=""
      className="relative flex min-h-[520px] items-end overflow-hidden bg-[radial-gradient(120%_90%_at_80%_10%,#2a2620_0%,#151517_45%,var(--background)_100%)] sm:min-h-[620px]"
    >
      {photo && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={photo}
          alt={featuredPhoto && featured ? featured.name : ""}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(to_top,rgba(11,11,12,0.92)_0%,rgba(11,11,12,0.55)_45%,rgba(11,11,12,0.45)_100%)]"
      />

      <div className={cn(CONTAINER, "relative flex flex-col gap-5 pt-24 pb-14 sm:gap-[22px] sm:pb-20")}>
        <p className="text-xs tracking-[0.3em] text-(--premium-accent) uppercase sm:text-[13px]">
          {place ? `${tradeName} · ${place}` : tradeName}
        </p>
        <h1 className="font-display max-w-[760px] text-[40px] leading-[1.05] font-semibold text-balance sm:text-6xl lg:text-[64px]">
          Encontre o seu próximo carro.
        </h1>
        <p className="max-w-[560px] text-base leading-relaxed text-[var(--premium-soft)] sm:text-lg">
          {total > 0
            ? `${formatNumber(total)} ${vehiclesLabel(total)} no estoque. Veja fotos e preços e fale direto com a loja.`
            : "Fale direto com a loja e encontre o seu próximo carro."}
        </p>
        <div className="flex flex-wrap gap-3.5">
          <Link href="/estoque" className={BUTTON_SOLID}>
            Ver estoque
          </Link>
          <PremiumContactButton className={BUTTON_LIGHT_OUTLINE}>
            <MessageCircle /> Falar com a loja
          </PremiumContactButton>
        </div>

        {featuredPhoto && featured && (
          <Link
            href={`/veiculo/${featured.publicId}`}
            data-premium-featured=""
            className="mt-4 flex w-fit max-w-full items-center gap-3 border-l-2 border-(--premium-accent) py-1 pl-4 text-sm transition-colors hover:text-(--premium-accent) lg:absolute lg:right-8 lg:bottom-20 lg:mt-0"
          >
            <span className="text-[11px] tracking-[0.2em] text-(--premium-accent) uppercase">Em destaque</span>
            <span className="min-w-0 truncate">
              {featured.brandName} {featured.modelName}
            </span>
            <span className="num font-semibold whitespace-nowrap">
              {formatCurrencyBRL(featured.salePrice)}
            </span>
          </Link>
        )}
      </div>
    </section>
  );
}

export function HomePremium({ storefront, total, vehicles, facets }: HomeProps) {
  const place = placeLabel(storefrontPlace(storefront));
  const items = differentialItems(storefront.differentials, storefront.warrantyMonths);
  const delivery = items.find((i) => i.code === "ENTREGA");
  const others = items.filter((i) => i.code !== "ENTREGA");
  const aboutParagraphs = (storefront.about ?? "")
    .split(/\r?\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const brands = facets?.brands ?? [];
  const news = vehicles.slice(0, NEWS);
  const rest = vehicles.slice(NEWS);

  return (
    <div>
      <PremiumHero
        tradeName={storefront.tradeName}
        place={place}
        bannerUrl={storefront.bannerUrl ?? null}
        featured={vehicles[0]}
        total={total}
      />

      {vehicles.length === 0 ? (
        <section className={cn(CONTAINER, "py-20")}>
          <div className="flex flex-col items-start gap-5 rounded-lg border border-border bg-card p-8 sm:p-12">
            <p className={EYEBROW}>Estoque</p>
            <h2 className={H2}>Estoque em atualização.</h2>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
              O estoque está sendo atualizado. Volte em breve ou fale com a loja.
            </p>
            <PremiumContactButton className={BUTTON_GOLD_OUTLINE}>
              <MessageCircle /> Falar com a loja
            </PremiumContactButton>
          </div>
        </section>
      ) : (
        <>
          {/* Destaques: os primeiros carros da vitrine; o primeiro é o destaque. */}
          <section className={cn(CONTAINER, "pt-16 pb-10 sm:pt-20")}>
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className={EYEBROW}>No estoque agora</p>
                <h2 className={cn(H2, "mt-2")}>Destaques</h2>
              </div>
              <Link
                href="/estoque"
                className="text-[13px] font-semibold tracking-[0.1em] text-(--premium-accent) uppercase transition-colors hover:text-foreground"
              >
                Ver todos →
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-6 lg:grid-cols-4">
              {news.map((v, i) => (
                <VehicleCardPremiumCompact
                  key={v.publicId}
                  vehicle={v}
                  badge={i === 0 ? "Destaque" : undefined}
                />
              ))}
            </div>
          </section>

          {/* Nossos veículos: busca, marcas do estoque e o restante dos carros. */}
          <section id="veiculos" className={cn(CONTAINER, "pt-10 pb-16 sm:pb-20")}>
            <h2 className={cn(H2, "mb-6")}>Nossos veículos</h2>
            <div className="mb-4">
              <PremiumStockSearch facets={facets} />
            </div>

            {brands.length > 0 && (
              <nav aria-label="Marcas do estoque" className="mb-7 flex flex-wrap gap-2.5">
                <Link
                  href="/estoque"
                  className="inline-flex min-h-11 items-center rounded-full border border-primary bg-primary px-[18px] text-sm font-medium text-primary-foreground"
                >
                  Todas
                </Link>
                {brands.map((b) => (
                  <Link
                    key={b.name}
                    href={`/estoque?brand=${encodeURIComponent(b.name)}`}
                    className="inline-flex min-h-11 items-center rounded-full border border-border px-[18px] text-sm font-medium text-foreground transition-colors hover:border-(--premium-accent) hover:text-(--premium-accent)"
                  >
                    {b.name}
                  </Link>
                ))}
              </nav>
            )}

            {rest.length > 0 && (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                {rest.map((v) => (
                  <VehicleCardPremium key={v.publicId} vehicle={v} />
                ))}
              </div>
            )}

            <div className="mt-9 flex justify-center">
              <Link href="/estoque" className={BUTTON_GOLD_OUTLINE}>
                {total > 0
                  ? `Ver todos os ${formatNumber(total)} veículos`
                  : "Ver todo o estoque"}
              </Link>
            </div>
          </section>
        </>
      )}

      {/* A loja: o texto escrito pelo lojista e os diferenciais marcados (fora a entrega). */}
      {(aboutParagraphs.length > 0 || others.length > 0) && (
        <section id="a-loja" className="border-y border-border bg-card">
          <div className={cn(CONTAINER, "grid grid-cols-1 gap-10 py-16 sm:py-20 lg:grid-cols-2 lg:gap-14")}>
            <div className="flex flex-col gap-5">
              <p className={EYEBROW}>A loja</p>
              <h2 className="font-display text-3xl leading-[1.15] font-semibold sm:text-[40px]">
                {aboutParagraphs.length > 0 ? "Sobre a loja" : "Diferenciais"}
              </h2>
            </div>
            <div className="flex flex-col gap-5">
              {aboutParagraphs.length > 0 && (
                <div className="space-y-4 text-base leading-[1.7] text-[var(--premium-soft)] sm:text-[17px]">
                  {aboutParagraphs.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              )}
              {others.length > 0 && (
                <ul
                  className={cn(
                    "grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2",
                    aboutParagraphs.length > 0 && "border-t border-border pt-6",
                  )}
                >
                  {others.map((item) => (
                    <li key={item.code} className="flex gap-3">
                      <item.icon className="mt-0.5 size-5 shrink-0 text-(--premium-accent)" aria-hidden="true" />
                      <span>
                        <span className="block text-sm font-semibold">{item.title}</span>
                        <span className="block text-sm text-muted-foreground">{item.body}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Delivery: só quando a loja marcou ENTREGA. */}
      {delivery && (
        <section id="delivery" className={cn(CONTAINER, "py-16 sm:py-20")}>
          <div className="flex flex-wrap items-center justify-between gap-8 rounded-lg border border-(--premium-accent) p-7 sm:p-12">
            <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-3">
              <p className={cn(EYEBROW, "flex items-center gap-2")}>
                <Truck className="size-4" aria-hidden="true" /> Delivery
              </p>
              <h2 className="font-display text-[28px] leading-tight font-semibold sm:text-[34px]">
                Entrega do seu carro.
              </h2>
              <p className="text-base leading-relaxed text-muted-foreground">
                {delivery.body} Consulte as regiões atendidas.
              </p>
            </div>
            <PremiumContactButton className={BUTTON_SOLID}>Quero saber mais</PremiumContactButton>
          </div>
        </section>
      )}
    </div>
  );
}
