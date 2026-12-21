"use client";

import * as React from "react";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Heart, Menu, MessageCircle, Phone, X } from "lucide-react";

import { Button } from "@/design-system/primitives/button";
import { telHref } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useContact } from "@/stores/contact";
import { useFavorites } from "@/stores/favorites";

import { BrandMark } from "./BrandMark";

import type { ChromeProps } from "../types";

const NAV = [
  { to: "/", label: "Início", exact: true },
  { to: "/estoque", label: "Estoque", exact: false },
  { to: "/financiamento", label: "Financiamento", exact: false },
  { to: "/vender", label: "Venda seu carro", exact: false },
  { to: "/onde-estamos", label: "Onde estamos", exact: false },
] as const;

export function HeaderModerno({ storefront }: ChromeProps) {
  const { tradeName, logoUrl, phone } = storefront;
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
    <header className="sticky top-0 z-40 bg-[var(--moderno-night)] text-white">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center gap-2 px-4 sm:px-6 lg:gap-6 lg:px-8">
        <button
          type="button"
          className="-ml-1.5 flex size-10 shrink-0 items-center justify-center rounded-[10px] transition-colors hover:bg-white/10 lg:hidden"
          aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
        >
          {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>

        <Link
          href="/"
          className="flex min-w-0 items-center rounded-md text-white outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <BrandMark tradeName={tradeName} logoUrl={logoUrl} />
        </Link>

        <nav aria-label="Principal" className="hidden shrink-0 items-center gap-5 lg:flex">
          {NAV.map((item) => {
            const active = isActive(item.to, item.exact);
            return (
              <Link
                key={item.to}
                href={item.to}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "text-[15px] font-medium whitespace-nowrap transition-colors hover:text-white",
                  active ? "text-white" : "text-[var(--moderno-night-muted)]",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          <Link
            href="/favoritos"
            aria-label="Favoritos"
            className="relative flex size-10 items-center justify-center rounded-[10px] transition-colors hover:bg-white/10"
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
              aria-label={`Ligar: ${phone}`}
              className="hidden h-10 min-w-10 items-center justify-center gap-2 rounded-[10px] px-2 text-sm font-medium whitespace-nowrap text-[var(--moderno-night-muted)] transition-colors hover:bg-white/10 hover:text-white xl:flex"
            >
              <Phone className="size-4 text-primary" />
              <span className="num hidden 2xl:inline">{phone}</span>
            </a>
          )}

          <Button
            onClick={() => openContact()}
            aria-label="Falar com a loja"
            className="h-11 rounded-[10px] px-3 text-[15px] font-semibold sm:px-[18px]"
          >
            <MessageCircle className="size-[18px]" />
            <span className="hidden sm:inline">Falar com a loja</span>
          </Button>
        </div>
      </div>

      {menuOpen && (
        <nav
          aria-label="Menu"
          className="border-t border-[var(--moderno-night-line)] bg-[var(--moderno-night)] lg:hidden"
        >
          <div className="mx-auto max-w-7xl space-y-1 px-4 py-3 sm:px-6 lg:px-8">
            {NAV.map((item) => {
              const active = isActive(item.to, item.exact);
              return (
                <Link
                  key={item.to}
                  href={item.to}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "block rounded-[10px] px-3 py-3 text-[15px] font-medium transition-colors hover:bg-white/10 hover:text-white",
                    active ? "bg-white/10 text-white" : "text-[var(--moderno-night-muted)]",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            {phone && (
              <a
                href={telHref(phone)}
                className="flex items-center gap-2 border-t border-[var(--moderno-night-line)] px-3 pt-3 pb-1.5 text-[15px] font-medium"
              >
                <Phone className="size-4 text-primary" />
                <span className="num">{phone}</span>
              </a>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
