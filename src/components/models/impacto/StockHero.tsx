import { formatNumber } from "@/lib/format";

import type { StockHeroProps } from "../types";

function totalText(total: number | null): string {
  if (total == null) return "Confira os carros disponíveis na loja.";
  if (total === 0) return "Nenhum carro à venda no momento.";
  return total === 1 ? "1 carro à venda agora." : `${formatNumber(total)} carros à venda agora.`;
}

/** Topo do estoque no Impacto: título grande em caixa alta e o total em destaque. */
export function StockHeroImpacto({ total }: StockHeroProps) {
  return (
    <section className="border-b border-border">
      <div className="mx-auto max-w-7xl px-4 pt-10 pb-8 sm:px-6 lg:px-8 lg:pt-14">
        <h1 className="font-display text-[clamp(2.5rem,7vw,3.625rem)] leading-[0.98] font-black tracking-[-0.02em] uppercase">
          Estoque <span className="text-primary">completo</span>
        </h1>
        <p className="num mt-3 text-lg text-muted-foreground">{totalText(total)}</p>
      </div>
    </section>
  );
}
