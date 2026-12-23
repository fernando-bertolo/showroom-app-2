import { cn } from "@/lib/utils";

/** Nome da loja em serifa, com a cidade (se houver) em dourado embaixo. */
export function PremiumBrand({
  tradeName,
  logoUrl,
  place,
  wrap = false,
}: {
  tradeName: string;
  logoUrl: string | null;
  place: string | null;
  /** Quebra o nome em linhas em vez de cortar com reticências (rodapé). */
  wrap?: boolean;
}) {
  if (logoUrl) {
    return (
      // Etiqueta clara: logo escuro não some no fundo preto.
      <span className="inline-flex shrink-0 items-center rounded bg-white px-2 py-1">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logoUrl} alt={tradeName} className="h-8 w-auto max-w-44 object-contain" />
      </span>
    );
  }
  return (
    <span className="flex min-w-0 flex-col">
      <span
        className={cn(
          "font-display text-base leading-tight font-bold tracking-[0.04em] uppercase sm:text-[22px] sm:tracking-[0.06em]",
          !wrap && "truncate",
        )}
      >
        {tradeName}
      </span>
      {place && (
        <span className="truncate text-[11px] tracking-[0.3em] text-(--premium-accent) uppercase">{place}</span>
      )}
    </span>
  );
}
