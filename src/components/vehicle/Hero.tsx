import { formatNumber } from "@/lib/format";

interface HeroProps {
  total: number | null;
}

/** Total desconhecido (API fora) não vira traço, e estoque vazio não vira "0 veículos". */
function stockLine(total: number | null): React.ReactNode {
  if (total === null) return "Veja os veículos disponíveis na nossa loja.";
  if (total === 0) return "O estoque está sendo atualizado. Volte em breve ou fale com a loja.";
  if (total === 1) return "1 veículo disponível na nossa loja.";
  return (
    <>
      <span className="num">{formatNumber(total)}</span> veículos disponíveis na nossa loja.
    </>
  );
}

export function Hero({ total }: HeroProps) {
  return (
    <section className="border-b border-border bg-sidebar">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <h1 className="max-w-2xl text-3xl font-bold tracking-tight text-balance sm:text-4xl">
          Encontre o carro certo para você.
        </h1>
        <p className="mt-3 max-w-xl text-muted-foreground">{stockLine(total)}</p>
      </div>
    </section>
  );
}
