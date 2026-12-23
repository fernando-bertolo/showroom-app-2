import { formatNumber } from "@/lib/format";

import type { StockHeroProps } from "../types";

function subtitle(total: number | null): string {
  if (total == null) return "Confira os veículos disponíveis na loja.";
  if (total === 0) return "O estoque está sendo atualizado. Volte em breve ou fale com a loja.";
  return total === 1 ? "1 veículo disponível na loja." : `${formatNumber(total)} veículos disponíveis na loja.`;
}

/** Topo do /estoque no modelo Claro: faixa cinza-clara com o total. */
export function ClaroStockHero({ total }: StockHeroProps) {
  return (
    <section className="bg-muted font-display">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <h1 className="text-[32px] leading-[1.1] font-extrabold tracking-[-0.02em] text-balance sm:text-[44px]">
          Encontre o seu carro
        </h1>
        <p className="num mt-3 text-base text-muted-foreground sm:text-lg">{subtitle(total)}</p>
      </div>
    </section>
  );
}
