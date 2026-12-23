import Link from "next/link";

import { formatNumber } from "@/lib/format";

import type { StockHeroProps } from "../types";

function totalText(total: number | null): string {
  if (total == null) return "Confira os veículos disponíveis na loja.";
  if (total === 0) return "O estoque está sendo atualizado. Volte em breve ou fale com a loja.";
  return total === 1 ? "1 veículo disponível." : `${formatNumber(total)} veículos disponíveis.`;
}

/** Topo escuro do estoque: caminho, título e total. */
export function StockHeroModerno({ total }: StockHeroProps) {
  return (
    <section className="bg-[var(--moderno-night)] text-white">
      <div className="mx-auto max-w-7xl px-4 pt-7 pb-9 sm:px-6 lg:px-8">
        <nav aria-label="Caminho" className="text-sm text-[var(--moderno-night-muted)]">
          <Link href="/" className="underline-offset-4 hover:text-white hover:underline">
            Início
          </Link>{" "}
          / Estoque
        </nav>
        <h1 className="mt-2.5 font-display text-4xl leading-[1.1] font-bold tracking-[-0.02em] sm:text-[44px]">
          Estoque completo
        </h1>
        <p className="num mt-2 text-[17px] text-[var(--moderno-night-muted)]">{totalText(total)}</p>
      </div>
    </section>
  );
}
