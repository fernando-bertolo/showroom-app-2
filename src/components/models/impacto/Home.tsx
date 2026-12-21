import Link from "next/link";

import { ArrowRight, Truck } from "lucide-react";

import { VehicleCard } from "@/components/vehicle/VehicleCard";
import { VehiclePhoto } from "@/components/vehicle/VehiclePhoto";
import { differentialItems } from "@/lib/differentials";
import { formatCurrencyBRL, formatNumber } from "@/lib/format";
import { fuelLabel } from "@/lib/labels";
import { cn } from "@/lib/utils";

import { StoreName, instagramHandle } from "./brand";
import { ContactButton } from "./ContactButton";

import type { HomeProps } from "@/components/templates/types";
import type { VehicleSummary } from "@/types/vehicle";

const CONTAINER = "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8";
const BTN =
  "font-display inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-7 py-4 text-base font-extrabold uppercase transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50";
const BTN_RED = cn(BTN, "bg-primary text-primary-foreground hover:bg-primary/90");
const BTN_DARK = cn(BTN, "bg-foreground text-background hover:bg-foreground/85");
const BTN_OUTLINE = cn(
  BTN,
  "border-2 border-foreground px-[26px] py-[14px] text-foreground hover:bg-foreground hover:text-background",
);
const H2 = "font-display text-[clamp(2rem,5vw,2.75rem)] leading-none font-black uppercase";
const LINK_ARROW =
  "font-display inline-flex items-center gap-1.5 text-[15px] font-extrabold text-primary uppercase hover:underline";

/** Página inicial do modelo Impacto ("foto grande"): títulos enormes, carro em destaque e vitrine. */
export function HomeImpacto({ storefront, total, vehicles }: HomeProps) {
  const items = differentialItems(storefront.differentials, storefront.warrantyMonths);
  const has = (code: string) => items.some((i) => i.code === code);
  const [featured, ...rest] = vehicles;
  const paragraphs = (storefront.about ?? "")
    .split(/\r?\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const insta = storefront.instagramUrl?.trim() ? storefront.instagramUrl.trim() : null;
  const handle = instagramHandle(insta);

  return (
    <div>
      <Hero storefront={storefront} total={total} featured={featured} financing={has("FINANCIAMENTO")} />

      {items.length > 0 && (
        <div data-impacto-differentials="" className="border-y-2 border-foreground">
          <ul className={cn(CONTAINER, "flex flex-wrap gap-x-8 gap-y-3 py-5")}>
            {items.map((item) => (
              <li
                key={item.code}
                className="font-display inline-flex items-center gap-2 text-sm font-extrabold uppercase"
              >
                <item.icon className="size-5 text-primary" aria-hidden />
                {item.title}
              </li>
            ))}
          </ul>
        </div>
      )}

      {featured ? (
        <FeaturedCar vehicle={featured} />
      ) : (
        <section className={cn(CONTAINER, "py-16 lg:py-[72px]")}>
          <div className="flex flex-col items-start gap-5 rounded-xl border-2 border-dashed border-border p-8 sm:p-10">
            <h2 className={H2}>Estoque em atualização</h2>
            <p className="max-w-xl text-lg text-muted-foreground">
              O estoque está sendo atualizado. Volte em breve ou fale com a loja.
            </p>
          </div>
        </section>
      )}

      {rest.length > 0 && (
        <section className={cn(CONTAINER, "py-16 lg:py-[72px]")}>
          <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
            <h2 className={H2}>Na vitrine agora</h2>
            <Link href="/estoque" className={LINK_ARROW}>
              Estoque completo <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5 lg:grid-cols-4">
            {rest.map((v) => (
              <VehicleCard key={v.publicId} vehicle={v} />
            ))}
          </div>
        </section>
      )}

      {has("FINANCIAMENTO") && (
        <section id="financie" className="bg-muted">
          <div className={cn(CONTAINER, "flex flex-col gap-8 py-16 lg:py-[72px]")}>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className={cn(H2, "max-w-2xl")}>Financiamento em 4 passos</h2>
              <Link href="/financiamento" className={BTN_RED}>
                Começar simulação
              </Link>
            </div>
            <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((step, i) => (
                <li
                  key={step.title}
                  className="flex flex-col gap-2.5 rounded-[10px] border border-border bg-card p-7"
                >
                  <span className="font-display num text-[44px] leading-none font-black text-primary">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="font-display text-xl font-extrabold uppercase">{step.title}</h3>
                  <p className="text-[15px] leading-relaxed text-muted-foreground">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {has("ENTREGA") && (
        <section id="entrega" className={cn(CONTAINER, "py-16 lg:py-[72px]")}>
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1fr_1.15fr]">
            <div className="flex flex-col items-start gap-4">
              <h2 className={H2}>Entrega do seu carro</h2>
              <p className="max-w-lg text-[17px] leading-relaxed text-muted-foreground">
                Negocie com a loja e combine a entrega do carro. Consulte as cidades atendidas.
              </p>
              <ContactButton className={cn(BTN_OUTLINE, "min-h-11 py-3 text-[15px]")}>
                Consultar minha cidade
              </ContactButton>
            </div>
            <div
              aria-hidden
              className="hidden aspect-[16/9] items-center justify-center rounded-xl bg-accent lg:flex"
            >
              <Truck className="size-24 text-primary" strokeWidth={1.5} />
            </div>
          </div>
        </section>
      )}

      {paragraphs.length > 0 && (
        <section className={cn(CONTAINER, "py-16 lg:py-[72px]")}>
          <div className="grid grid-cols-1 gap-6 border-t-2 border-foreground pt-8 lg:grid-cols-[1fr_1.4fr] lg:gap-12">
            <h2 className={H2}>Sobre a loja</h2>
            <div className="space-y-4 text-lg leading-relaxed text-muted-foreground">
              {paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>
        </section>
      )}

      {insta && (
        <section className={cn(CONTAINER, "pb-6")}>
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-foreground px-6 py-8 text-background sm:px-10">
            <h2 className="font-display text-[clamp(1.25rem,4vw,2rem)] leading-tight font-black [overflow-wrap:anywhere] uppercase">
              {handle ? `Siga ${handle}` : "Siga no Instagram"}
            </h2>
            <a
              href={insta}
              target="_blank"
              rel="noreferrer"
              className="font-display inline-flex items-center gap-1.5 text-[15px] font-extrabold uppercase hover:underline"
            >
              Abrir Instagram <ArrowRight className="size-4" aria-hidden />
            </a>
          </div>
        </section>
      )}
    </div>
  );
}

/** Passos genéricos do financiamento: sem taxa, parcela nem prazo. */
const STEPS = [
  { title: "Escolha o carro", body: "No site ou na loja." },
  { title: "Mande seus dados", body: "Nome, CPF e valor de entrada." },
  { title: "Receba a proposta", body: "Sujeita à análise de crédito." },
  { title: "Feche com a loja", body: "Combine os detalhes e saia dirigindo." },
];

function Hero({
  storefront,
  total,
  featured,
  financing,
}: {
  storefront: HomeProps["storefront"];
  total: number;
  featured: VehicleSummary | undefined;
  financing: boolean;
}) {
  const photo = storefront.bannerUrl || featured?.coverImage || null;

  return (
    <section className={cn(CONTAINER, "grid grid-cols-1 gap-8 pt-6 pb-16 lg:grid-cols-[1.1fr_1fr] lg:gap-6 lg:pt-10")}>
      <div className="flex flex-col justify-center gap-7 py-2">
        <h1 className="font-display text-[clamp(2rem,8vw,3.625rem)] leading-[0.98] font-black tracking-[-0.02em] text-balance uppercase lg:text-[clamp(2.25rem,3.4vw,3.625rem)]">
          O carro certo.
          <br />
          Preço na vitrine.
          <br />
          <span className="text-primary">Sem enrolação.</span>
        </h1>
        <p className="max-w-[480px] text-lg leading-relaxed text-muted-foreground">
          Veja fotos, preço e ficha de cada carro e fale direto com a loja.
        </p>
        <div className="flex flex-wrap gap-3">
          {total > 0 ? (
            <Link href="/estoque" className={BTN_DARK}>
              {total === 1 ? "Ver o carro" : `Ver os ${formatNumber(total)} carros`}
            </Link>
          ) : (
            <ContactButton className={BTN_DARK}>Falar com a loja</ContactButton>
          )}
          {financing ? (
            <Link href="/financiamento" className={BTN_OUTLINE}>
              Simular financiamento
            </Link>
          ) : (
            total > 0 && <ContactButton className={BTN_OUTLINE}>Falar com a loja</ContactButton>
          )}
        </div>
      </div>

      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl lg:aspect-auto lg:min-h-[440px]">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photo}
            alt={storefront.bannerUrl ? storefront.tradeName : (featured?.name ?? storefront.tradeName)}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex items-end bg-primary p-6 sm:p-8">
            <StoreName
              tradeName={storefront.tradeName}
              className="text-[clamp(2rem,6vw,3.5rem)] leading-[0.95] break-words text-primary-foreground"
              accentClassName="text-primary-foreground/70"
            />
          </div>
        )}
      </div>
    </section>
  );
}

function FeaturedCar({ vehicle }: { vehicle: VehicleSummary }) {
  const stats = [
    { label: "Km", value: formatNumber(vehicle.mileage) },
    { label: "Ano", value: `${vehicle.manufacturerYear}/${vehicle.modelYear}` },
    vehicle.fuelType ? { label: "Combustível", value: fuelLabel(vehicle.fuelType) } : null,
  ].filter((s): s is { label: string; value: string } => s !== null);
  const sub = [vehicle.versionName, `${vehicle.manufacturerYear}/${vehicle.modelYear}`]
    .filter(Boolean)
    .join(" · ");

  return (
    <section id="semana" data-impacto-featured="" className="bg-foreground text-background">
      <div className={cn(CONTAINER, "grid grid-cols-1 items-center gap-10 py-16 lg:grid-cols-[1.35fr_1fr] lg:gap-12 lg:py-[72px]")}>
        <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-white/10">
          {vehicle.coverImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={vehicle.coverImage}
              alt={vehicle.name}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <VehiclePhoto seed={vehicle.publicId} className="absolute inset-0" />
          )}
        </div>

        <div className="flex min-w-0 flex-col items-start gap-5">
          <span className="font-display rounded bg-primary px-3 py-1.5 text-[13px] font-extrabold tracking-[0.1em] text-primary-foreground uppercase">
            Destaque
          </span>
          <div>
            <h2 className="font-display text-[clamp(2.25rem,5vw,2.875rem)] leading-none font-black break-words uppercase">
              {vehicle.brandName} {vehicle.modelName}
            </h2>
            <p className="num mt-2 text-[17px] text-background/70">{sub}</p>
          </div>
          <dl className="grid w-full grid-cols-[repeat(auto-fit,minmax(6.5rem,1fr))] gap-4">
            {stats.map((s) => (
              <div key={s.label} className="border-t-2 border-background pt-2.5">
                <dt className="text-xs font-semibold tracking-[0.08em] text-background/55 uppercase">
                  {s.label}
                </dt>
                <dd className="font-display num mt-1 text-xl font-extrabold sm:text-[22px]">{s.value}</dd>
              </div>
            ))}
          </dl>
          <p className="font-display num text-[clamp(2.25rem,5vw,2.75rem)] leading-none font-black">
            {formatCurrencyBRL(vehicle.salePrice)}
          </p>
          <Link href={`/veiculo/${vehicle.publicId}`} className={BTN_RED}>
            Quero este carro
          </Link>
        </div>
      </div>
    </section>
  );
}
