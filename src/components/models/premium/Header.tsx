"use client";

import * as React from "react";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Heart, Menu, MessageCircle, Phone, X } from "lucide-react";

import { telHref } from "@/lib/format";
import { placeLabel, storefrontPlace } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { useContact } from "@/stores/contact";
import { useFavorites } from "@/stores/favorites";

import { PremiumBrand } from "./Brand";
import { BUTTON_GOLD_OUTLINE, CONTAINER } from "./styles";

import type { ChromeProps } from "../types";

const NAV = [
  { to: "/", label: "Início", exact: true },
  { to: "/estoque", label: "Estoque", exact: false },
  { to: "/financiamento", label: "Financiamento", exact: false },
  { to: "/vender", label: "Venda seu carro", exact: false },
  { to: "/onde-estamos", label: "Onde estamos", exact: false },
] as const;

export function PremiumHeader({ storefront }: ChromeProps) {
  const { tradeName, logoUrl, phone } = storefront;
  const place = placeLabel(storefrontPlace(storefront));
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

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      <div className={cn(CONTAINER, "flex min-h-20 items-center gap-3 py-3 xl:gap-8")}>
        <button
          type="button"
          className="-ml-2 inline-flex size-10 shrink-0 items-center justify-center rounded-sm text-foreground transition-colors hover:bg-accent xl:hidden"
          aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
        >
          {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>

        <Link
          href="/"
          className="flex min-w-0 items-center rounded-sm outline-none xl:shrink-0 focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <PremiumBrand tradeName={tradeName} logoUrl={logoUrl} place={place} />
        </Link>

        <nav aria-label="Principal" className="mx-auto hidden items-center gap-6 xl:flex">
          {NAV.map((item) => (
            <Link
              key={item.to}
              href={item.to}
              aria-current={isActive(item.to, item.exact) ? "page" : undefined}
              className={cn(
                "py-2 text-[13px] tracking-[0.1em] whitespace-nowrap text-foreground uppercase transition-colors hover:text-(--premium-accent)",
                isActive(item.to, item.exact) && "text-(--premium-accent)",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-2 xl:ml-0">
          <Link
            href="/favoritos"
            aria-label="Favoritos"
            className="relative inline-flex size-10 items-center justify-center rounded-sm text-foreground transition-colors hover:text-(--premium-accent)"
          >
            <Heart className="size-5" />
            {count > 0 && (
              <span className="num absolute top-0.5 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
                {count}
              </span>
            )}
          </Link>

          {phone && (
            <a
              href={telHref(phone)}
              className="hidden items-center gap-2 px-2 text-sm whitespace-nowrap text-foreground transition-colors hover:text-(--premium-accent) 2xl:flex"
            >
              <Phone className="size-4 text-(--premium-accent)" />
              <span className="num">{phone}</span>
            </a>
          )}

          <button
            type="button"
            onClick={() => openContact()}
            aria-label="Falar com a loja"
            className={cn(BUTTON_GOLD_OUTLINE, "px-3 text-[13px] sm:px-[18px]")}
          >
            <MessageCircle />
            <span className="hidden sm:inline">Falar com a loja</span>
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav aria-label="Menu" className="border-t border-border bg-background xl:hidden">
          <div className={cn(CONTAINER, "space-y-1 py-3")}>
            {NAV.map((item) => (
              <Link
                key={item.to}
                href={item.to}
                aria-current={isActive(item.to, item.exact) ? "page" : undefined}
                className={cn(
                  "block rounded-sm px-3 py-3 text-[13px] tracking-[0.12em] text-foreground uppercase transition-colors hover:bg-accent",
                  isActive(item.to, item.exact) && "text-(--premium-accent)",
                )}
              >
                {item.label}
              </Link>
            ))}
            {phone && (
              <a
                href={telHref(phone)}
                className="flex items-center gap-2 border-t border-border px-3 pt-4 pb-2 text-sm"
              >
                <Phone className="size-4 text-(--premium-accent)" />
                <span className="num">{phone}</span>
              </a>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
