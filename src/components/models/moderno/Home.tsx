import Link from "next/link";

import { ArrowRight, Car, MessageCircle } from "lucide-react";

import { ContactButton } from "@/components/contact/ContactButton";
import { VehiclePhoto } from "@/components/vehicle/VehiclePhoto";
import { differentialItems } from "@/lib/differentials";
import { formatCurrencyBRL, formatNumber, telHref, waHref } from "@/lib/format";
import { storefrontAddressText, storefrontPlace } from "@/lib/seo";
import { cn } from "@/lib/utils";

import { HomeSearch } from "./HomeSearch";
import { VehicleCardModerno } from "./VehicleCard";

import type { HomeProps } from "@/components/templates/types";
import type { VehicleSummary } from "@/types/vehicle";

const WRAP = "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8";
const EYEBROW = "text-sm font-semibold tracking-[0.08em] uppercase";
const BTN =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] px-[22px] py-3 text-base font-semibold transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50";
const BTN_ACCENT = cn(BTN, "bg-primary text-primary-foreground hover:bg-primary/90");
const BTN_DARK = cn(BTN, "bg-[var(--moderno-night)] text-white hover:bg-[var(--moderno-night)]/90");

/** Foto grande do hero: banner da loja; sem banner, o primeiro carro (destaque); sem carros, um fundo do tema. */
function HeroPicture({
  bannerUrl,
  tradeName,
  featured,
}: {
  bannerUrl: string | null;
  tradeName: string;
  featured: VehicleSummary | undefined;
}) {
  const frame =
    "relative aspect-[16/10] w-full min-w-0 flex-[1_1_440px] overflow-hidden rounded-[18px] bg-[var(--moderno-night-2)]";

  if (bannerUrl) {
    return (
      <div className={frame}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={bannerUrl} alt={tradeName} className="h-full w-full object-cover" />
      </div>
    );
  }

  if (featured) {
    return (
      <Link
        href={`/veiculo/${featured.publicId}`}
        data-destaque={featured.publicId}
        className={cn(frame, "group block outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50")}
      >
        {featured.coverImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={featured.coverImage}
            alt={featured.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transition-none"
          />
        ) : (
          <VehiclePhoto seed={featured.publicId} iconClassName="size-12" />
        )}
        <span className="absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-xl bg-[var(--moderno-night)]/85 px-4 py-3 backdrop-blur-sm sm:inset-x-4 sm:bottom-4">
          <span className="min-w-0">
            <span className="block text-xs font-semibold tracking-[0.08em] text-primary uppercase">
              Destaque
            </span>
            <span className="block truncate font-display text-lg font-semibold">
              {featured.brandName} {featured.modelName}
            </span>
          </span>
          <span className="num font-display text-xl font-bold whitespace-nowrap">
            {formatCurrencyBRL(featured.salePrice)}
          </span>
        </span>
      </Link>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={cn(
        frame,
        "hidden items-center justify-center bg-[radial-gradient(circle_at_70%_30%,color-mix(in_oklab,var(--primary)_35%,transparent),transparent_60%)] sm:flex",
      )}
    >
      <Car className="size-20 text-white/15" strokeWidth={1.25} />
    </div>
  );
}

export function HomeModerno({ storefront, total, vehicles, facets }: HomeProps) {
  const items = differentialItems(storefront.differentials, storefront.warrantyMonths);
  const codes = new Set(items.map((i) => i.code));
  const hasFinancing = codes.has("FINANCIAMENTO");
  const acceptsTrade = codes.has("ACEITA_TROCA");
  const about = (storefront.about ?? "")
    .split(/\r?\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const place = storefrontPlace(storefront);
  const address = storefrontAddressText(storefront);
  const { businessHours, phone, whatsapp } = storefront;
  const hasVisit = Boolean(address || businessHours || phone || whatsapp);
  const showSearch = (facets?.brands.length ?? 0) > 0;
  const featured = vehicles[0];

  const eyebrow = place
    ? `Carros à venda em ${place.city}`
    : total > 0
      ? `${formatNumber(total)} ${total === 1 ? "veículo" : "veículos"} no estoque`
      : null;

  return (
    <div>
      {/* Hero escuro */}
      <section className="bg-[var(--moderno-night)] text-white">
        <div
          className={cn(
            WRAP,
            "flex flex-wrap items-center gap-10 pt-10 sm:pt-14 lg:gap-12",
            showSearch ? "pb-[72px]" : "pb-14",
          )}
        >
          <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-5">
            {eyebrow && <p className={cn(EYEBROW, "text-primary")}>{eyebrow}</p>}
            <h1 className="font-display text-[40px] leading-[1.05] font-bold tracking-[-0.02em] text-balance sm:text-5xl lg:text-[56px]">
              Seu próximo carro, sem complicação.
            </h1>
            <p className="max-w-[520px] text-lg leading-[1.55] text-[var(--moderno-night-muted)]">
              Veja o estoque completo e fale direto com a loja, tudo pelo site.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/estoque" className={cn(BTN_ACCENT, "px-6 py-[15px]")}>
                Ver estoque
              </Link>
              {hasFinancing ? (
                <Link
                  href="/financiamento"
                  className={cn(BTN, "border border-[var(--moderno-night-line)] px-6 text-white hover:bg-white/10")}
                >
                  Simular financiamento
                </Link>
              ) : (
                <ContactButton
                  variant="ghost"
                  className={cn(
                    BTN,
                    "h-auto border border-[var(--moderno-night-line)] px-6 text-white hover:bg-white/10 hover:text-white",
                  )}
                >
                  <MessageCircle className="size-[18px]" /> Falar com a loja
                </ContactButton>
              )}
            </div>
          </div>
          <HeroPicture
            bannerUrl={storefront.bannerUrl ?? null}
            tradeName={storefront.tradeName}
            featured={featured}
          />
        </div>
      </section>

      {/* Busca sobre o hero (só com marcas no estoque) */}
      {showSearch && facets && (
        <section aria-label="Buscar veículo" className={cn(WRAP, "relative z-10 -mt-10")}>
          <HomeSearch facets={facets} />
        </section>
      )}

      {/* Diferenciais marcados pela loja */}
      {items.length > 0 && (
        <section
          aria-label="Diferenciais da loja"
          className={cn(WRAP, "grid grid-cols-1 gap-4 pt-10 pb-2 sm:grid-cols-2 lg:grid-cols-3")}
        >
          {items.map((item) => (
            <div key={item.code} className="flex items-start gap-3">
              <span className="flex size-10 flex-none items-center justify-center rounded-[10px] bg-[var(--moderno-tint)] text-[var(--moderno-ink)]">
                <item.icon className="size-5" />
              </span>
              <div>
                <p className="font-semibold">{item.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{item.body}</p>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Destaques */}
      <section className={cn(WRAP, "py-14")}>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className={cn(EYEBROW, "text-[var(--moderno-ink)]")}>Destaques</p>
            <h2 className="mt-1.5 font-display text-[30px] leading-[1.15] font-bold tracking-[-0.01em] sm:text-4xl">
              Disponíveis agora
            </h2>
          </div>
          {vehicles.length > 0 && (
            <Link
              href="/estoque"
              className="inline-flex items-center gap-1 text-base font-semibold text-[var(--moderno-ink)] hover:underline"
            >
              {total > vehicles.length ? `Ver os ${formatNumber(total)} carros` : "Ver todo o estoque"}
              <ArrowRight className="size-4" />
            </Link>
          )}
        </div>
        {vehicles.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {vehicles.map((v) => (
              <VehicleCardModerno key={v.publicId} vehicle={v} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 rounded-[14px] border border-dashed border-input bg-card px-6 py-10 text-center">
            <p className="text-muted-foreground">
              O estoque está sendo atualizado. Volte em breve ou fale com a loja.
            </p>
            <ContactButton className="h-11 rounded-[10px] px-5 text-[15px] font-semibold">
              <MessageCircle className="size-[18px]" /> Falar com a loja
            </ContactButton>
          </div>
        )}
      </section>

      {/* Financiamento (só se a loja oferece) + venda do carro */}
      <section
        className={cn(
          WRAP,
          "grid grid-cols-1 gap-6 pb-16",
          hasFinancing && "lg:grid-cols-2",
        )}
      >
        {hasFinancing && (
          <div
            id="financiamento"
            className="flex flex-col gap-4 rounded-[18px] bg-[var(--moderno-night)] p-7 text-white sm:p-10"
          >
            <p className={cn(EYEBROW, "text-primary")}>Financiamento</p>
            <h2 className="font-display text-[26px] leading-[1.2] font-bold sm:text-[30px]">
              Simule a parcela antes de vir à loja
            </h2>
            <p className="text-base leading-[1.55] text-[var(--moderno-night-muted)]">
              Escolha o carro e envie seus dados. A loja analisa e responde com as condições.
            </p>
            <Link href="/financiamento" className={cn(BTN_ACCENT, "self-start")}>
              Pedir simulação
            </Link>
          </div>
        )}
        <div
          id="venda"
          className="flex flex-col gap-4 rounded-[18px] border border-border bg-card p-7 sm:p-10"
        >
          <p className={cn(EYEBROW, "text-[var(--moderno-ink)]")}>
            {acceptsTrade ? "Venda ou troca" : "Venda seu carro"}
          </p>
          <h2 className="font-display text-[26px] leading-[1.2] font-bold sm:text-[30px]">
            Quer vender seu carro?
          </h2>
          <p className="text-base leading-[1.55] text-muted-foreground">
            Conte sobre o seu carro e a loja responde.
            {acceptsTrade && " Ele também pode entrar como parte do pagamento."}
          </p>
          <Link href="/vender" className={cn(BTN_DARK, "self-start")}>
            Enviar meu carro
          </Link>
        </div>
      </section>

      {/* Sobre a loja (só com texto) */}
      {about.length > 0 && (
        <section className={cn(WRAP, "pb-16")}>
          <div className="grid grid-cols-1 gap-6 rounded-[18px] border border-border bg-card p-7 sm:p-10 lg:grid-cols-[1fr_2fr] lg:gap-12">
            <h2 className="font-display text-[28px] leading-[1.2] font-bold sm:text-[32px]">
              Sobre a loja
            </h2>
            <div className="space-y-4 text-base leading-[1.6] text-muted-foreground">
              {about.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Visite a loja (só com endereço, horário ou contato) */}
      {hasVisit && (
        <section id="loja" className="border-t border-border bg-card">
          <div className={cn(WRAP, "flex flex-wrap items-center gap-10 py-14")}>
            <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-[18px]">
              <h2 className="font-display text-[28px] font-bold sm:text-[32px]">Visite a loja</h2>
              {address && (
                <div>
                  <p className="text-[13px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">
                    Endereço
                  </p>
                  <p className="mt-1 text-[17px]">{address}</p>
                </div>
              )}
              {businessHours && (
                <div>
                  <p className="text-[13px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">
                    Horário
                  </p>
                  <p className="mt-1 text-[17px] whitespace-pre-line">{businessHours}</p>
                </div>
              )}
              {(phone || whatsapp) && (
                <div>
                  <p className="text-[13px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">
                    Contato
                  </p>
                  <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[17px]">
                    {phone && (
                      <a href={telHref(phone)} className="num hover:underline">
                        {phone}
                      </a>
                    )}
                    {whatsapp && (
                      <a
                        href={waHref(whatsapp)}
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium text-[var(--moderno-ink)] hover:underline"
                      >
                        WhatsApp
                      </a>
                    )}
                  </p>
                </div>
              )}
              <Link href="/onde-estamos" className={cn(BTN_ACCENT, "self-start")}>
                Como chegar
              </Link>
            </div>
            {address && (
              <div className="relative aspect-[16/9] w-full min-w-0 flex-[1_1_440px] overflow-hidden rounded-2xl bg-muted">
                <iframe
                  title={`Mapa — ${storefront.tradeName}`}
                  src={`https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`}
                  className="absolute inset-0 h-full w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
