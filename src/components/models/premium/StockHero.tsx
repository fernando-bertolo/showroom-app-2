import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

import { CONTAINER, EYEBROW } from "./styles";

import type { StockHeroProps } from "../types";

/** Topo do /estoque no visual Premium. */
export function PremiumStockHero({ total }: StockHeroProps) {
  return (
    <section className="border-b border-border">
      <div className={cn(CONTAINER, "flex flex-col gap-3 py-12 sm:py-16")}>
        <p className={EYEBROW}>Estoque</p>
        <h1 className="font-display text-4xl leading-tight font-semibold sm:text-5xl">
          Nossos veículos
        </h1>
        {total === 0 && (
          <p className="text-base text-muted-foreground">
            O estoque está sendo atualizado. Volte em breve ou fale com a loja.
          </p>
        )}
        {total != null && total > 0 && (
          <p className="text-base text-muted-foreground">
            <span className="num text-foreground">{formatNumber(total)}</span>{" "}
            {total === 1 ? "veículo disponível" : "veículos disponíveis"} na loja.
          </p>
        )}
      </div>
    </section>
  );
}
