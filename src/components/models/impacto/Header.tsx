"use client";

import * as React from "react";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Heart, Menu, MessageCircle, Phone, X } from "lucide-react";

import { telHref } from "@/lib/format";
import { storefrontAddressText } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { useContact } from "@/stores/contact";
import { useFavorites } from "@/stores/favorites";

import { StoreName } from "./brand";

import type { ChromeProps } from "../types";

const NAV = [
  { to: "/", label: "Início", exact: true },
  { to: "/estoque", label: "Estoque", exact: false },
  { to: "/financiamento", label: "Financiamento", exact: false },
  { to: "/vender", label: "Venda seu carro", exact: false },
  { to: "/onde-estamos", label: "Onde estamos", exact: false },
] as const;

/** Cabeçalho do Impacto: faixa preta com endereço/horário/telefone e a barra com logo, menu e CTA. */
export function HeaderImpacto({ storefront }: ChromeProps) {
  const { tradeName, logoUrl, phone, businessHours } = storefront;
  const pathname = usePathname();
  const { count } = useFavorites();
  const { openContact } = useContact();
  const [menuOpen, setMenuOpen] = React.useState(false);

  // Fecha o menu mobile ao navegar para outra página.
  React.useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const isActive = (to: string, exact: boolean) =>
    exact ? pathname === to : pathname === to || pathname.startsWith(`${to}/`);

  const address = storefrontAddressText(storefront);
  const info = [address, businessHours].filter(Boolean).join(" · ");

  return (
    <>
      {(info || phone) && (
        <div data-impacto-topbar="" className="bg-foreground text-sm text-background">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6 lg:px-8">
            <span className="hidden min-w-0 truncate text-background/85 md:block">{info}</span>
            {phone && (
              <a
                href={telHref(phone)}
                className="num ml-auto inline-flex shrink-0 items-center gap-2 font-medium transition-colors hover:text-background/80"
              >
                <Phone className="size-3.5" />
                {phone}
              </a>
            )}
          </div>
        </div>
      )}

      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex h-18 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8 xl:gap-8">
          <Link
            href="/"
            className="flex min-w-0 shrink items-center rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            {logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logoUrl} alt={tradeName} className="h-11 w-auto max-w-48 object-contain" />
            ) : (
              <StoreName tradeName={tradeName} className="text-lg leading-none sm:text-2xl" />
            )}
          </Link>

          <nav aria-label="Principal" className="hidden items-center gap-6 xl:flex">
            {NAV.map((item) => (
              <Link
                key={item.to}
                href={item.to}
                aria-current={isActive(item.to, item.exact) ? "page" : undefined}
                className={cn(
                  "font-display border-b-2 border-transparent py-1 text-sm font-bold whitespace-nowrap uppercase transition-colors hover:text-primary",
                  isActive(item.to, item.exact) && "border-primary",
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-2">
            <Link
              href="/favoritos"
              aria-label="Favoritos"
              className="relative inline-flex size-11 items-center justify-center rounded-lg transition-colors hover:bg-accent"
            >
              <Heart className="size-5" />
              {count > 0 && (
                <span className="num absolute top-0.5 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
                  {count}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => openContact()}
              aria-label="Falar com a loja"
              className="font-display inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-3 text-sm font-bold text-primary-foreground uppercase transition-colors hover:bg-primary/90 sm:px-5"
            >
              <MessageCircle className="size-[18px]" />
              <span className="hidden sm:inline">Falar com a loja</span>
            </button>

            <button
              type="button"
              className="inline-flex size-11 items-center justify-center rounded-lg transition-colors hover:bg-accent xl:hidden"
              aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
            >
              {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav aria-label="Menu" className="border-t border-border bg-background xl:hidden">
            <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
              {NAV.map((item) => (
                <Link
                  key={item.to}
                  href={item.to}
                  aria-current={isActive(item.to, item.exact) ? "page" : undefined}
                  className={cn(
                    "font-display block border-b border-border py-3 text-base font-bold uppercase transition-colors last:border-b-0 hover:text-primary",
                    isActive(item.to, item.exact) && "text-primary",
                  )}
                >
                  {item.label}
                </Link>
              ))}
              {phone && (
                <a
                  href={telHref(phone)}
                  className="num flex items-center gap-2 border-t border-border pt-3 pb-1.5 text-sm font-medium"
                >
                  <Phone className="size-4 text-primary" />
                  {phone}
                </a>
              )}
            </div>
          </nav>
        )}
      </header>
    </>
  );
}
