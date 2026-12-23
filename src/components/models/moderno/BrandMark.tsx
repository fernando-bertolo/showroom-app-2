/** Logo da loja (num fundo claro, para logos escuros não sumirem) ou inicial + nome. */
export function BrandMark({ tradeName, logoUrl }: { tradeName: string; logoUrl: string | null }) {
  if (logoUrl) {
    return (
      <span className="flex items-center rounded-lg bg-white px-2 py-1">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logoUrl} alt={tradeName} className="h-8 w-auto max-w-40 object-contain" />
      </span>
    );
  }
  const initial = tradeName.trim().charAt(0).toUpperCase();
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      {initial && (
        <span
          aria-hidden="true"
          className="flex size-9 shrink-0 items-center justify-center rounded-[9px] bg-primary font-display text-lg font-bold text-primary-foreground"
        >
          {initial}
        </span>
      )}
      <span className="truncate font-display text-xl font-bold tracking-[-0.01em]">
        {tradeName}
      </span>
    </span>
  );
}
