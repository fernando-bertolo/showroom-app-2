"use client";

import * as React from "react";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Heart, Menu, MessageCircle, Phone, X } from "lucide-react";

import { telHref } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useContact } from "@/stores/contact";
import { useFavorites } from "@/stores/favorites";

import { ClaroLogo } from "./Logo";

import type { ChromeProps } from "../types";

const NAV = [
  { to: "/", label: "Início", exact: true },
  { to: "/estoque", label: "Estoque", exact: false },
  { to: "/financiamento", label: "Financiamento", exact: false },
  { to: "/vender", label: "Venda seu carro", exact: false },
  { to: "/onde-estamos", label: "Onde estamos", exact: false },
] as const;

const FOCUS = "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50";

export function ClaroHeader({ storefront }: ChromeProps) {
  const pathname = usePathname();
  const { count } = useFavorites();
  const { openContact } = useContact();
  const [menuOpen, setMenuOpen] = React.useState(false);
  const { phone } = storefront;

  // Fecha o menu mobile ao navegar para outra página.
  React.useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const isActive = (to: string, exact: boolean) =>
    exact ? pathname === to : pathname === to || pathname.startsWith(`${to}/`);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background font-display">
      <div className="mx-auto flex min-h-[72px] max-w-7xl items-center gap-3 px-4 py-3 sm:px-6 lg:gap-6 lg:px-8">
        <button
          type="button"
          className={cn(
            "inline-flex size-10 shrink-0 items-center justify-center rounded-[10px] text-foreground hover:bg-muted lg:hidden",
            FOCUS,
          )}
          aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
        >
          {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>

        <Link href="/" className={cn("flex min-w-0 items-center rounded-md", FOCUS)}>
          <ClaroLogo storefront={storefront} />
        </Link>

        <nav aria-label="Principal" className="hidden items-center gap-6 lg:ml-4 lg:flex">
          {NAV.map((item) => (
            <Link
              key={item.to}
              href={item.to}
              aria-current={isActive(item.to, item.exact) ? "page" : undefined}
              className={cn(
                "rounded-md py-2 text-[15px] font-semibold whitespace-nowrap text-foreground transition-colors hover:text-primary",
                isActive(item.to, item.exact) && "text-primary",
                FOCUS,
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
            className={cn(
              "relative inline-flex size-11 items-center justify-center rounded-[10px] text-foreground transition-colors hover:bg-muted",
              FOCUS,
            )}
          >
            <Heart className="size-5" />
            {count > 0 && (
              <span className="num absolute top-0.5 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                {count}
              </span>
            )}
          </Link>

          {phone && (
            <a
              href={telHref(phone)}
              className={cn(
                "hidden items-center gap-2 rounded-md px-2 text-[15px] font-semibold text-foreground hover:text-primary xl:flex",
                FOCUS,
              )}
            >
              <Phone className="size-4 text-primary" />
              <span className="num">{phone}</span>
            </a>
          )}

          <button
            type="button"
            onClick={() => openContact()}
            aria-label="Falar com a loja"
            className={cn(
              "inline-flex min-h-11 items-center gap-2 rounded-[10px] bg-[var(--claro-contact)] px-3 text-[15px] font-bold text-white transition-colors hover:bg-[var(--claro-contact-hover)] sm:px-4",
              FOCUS,
            )}
          >
            <MessageCircle className="size-[18px]" />
            <span className="hidden sm:inline">Falar com a loja</span>
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav aria-label="Menu" className="border-t border-border bg-background lg:hidden">
          <div className="mx-auto max-w-7xl space-y-1 px-4 py-3 sm:px-6">
            {NAV.map((item) => (
              <Link
                key={item.to}
                href={item.to}
                aria-current={isActive(item.to, item.exact) ? "page" : undefined}
                className={cn(
                  "block rounded-[10px] px-3 py-3 text-[15px] font-semibold text-foreground transition-colors hover:bg-muted",
                  isActive(item.to, item.exact) && "bg-muted text-primary",
                )}
              >
                {item.label}
              </Link>
            ))}
            {phone && (
              <a
                href={telHref(phone)}
                className="flex items-center gap-2 border-t border-border px-3 pt-3 pb-1.5 text-[15px] font-semibold"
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
