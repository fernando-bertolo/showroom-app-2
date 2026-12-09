interface AboutStoreProps {
  text: string | null | undefined;
  title?: string;
  className?: string;
}

/** Texto "Sobre a loja" escrito pelo lojista. Sem texto, não renderiza nada. */
export function AboutStore({ text, title = "Sobre a loja", className }: AboutStoreProps) {
  const paragraphs = (text ?? "")
    .split(/\r?\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (paragraphs.length === 0) return null;

  return (
    <div className={className}>
      <h2 className="text-2xl font-bold tracking-tight text-balance sm:text-3xl">{title}</h2>
      <div className="mt-4 space-y-4 text-sm leading-relaxed text-muted-foreground">
        {paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
    </div>
  );
}
