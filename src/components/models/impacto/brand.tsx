import { cn } from "@/lib/utils";

/**
 * Nome da loja em caixa alta, com a última palavra na cor de destaque
 * (como o "Sua<b>Revenda</b>" do design). Nome de uma palavra só fica inteiro.
 */
export function StoreName({
  tradeName,
  className,
  accentClassName = "text-primary",
}: {
  tradeName: string;
  className?: string;
  accentClassName?: string;
}) {
  const name = tradeName.trim();
  const cut = name.lastIndexOf(" ");
  return (
    <span className={cn("font-display font-black tracking-tight uppercase", className)}>
      {cut > 0 ? (
        <>
          {name.slice(0, cut)} <span className={accentClassName}>{name.slice(cut + 1)}</span>
        </>
      ) : (
        name
      )}
    </span>
  );
}

/** "@usuario" a partir da URL do Instagram; null se a URL não tiver um usuário. */
export function instagramHandle(url: string | null | undefined): string | null {
  if (!url?.trim()) return null;
  const raw = url.trim();
  let path = raw;
  try {
    path = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`).pathname;
  } catch {
    return null;
  }
  const user = path.split("/").find(Boolean)?.replace(/^@/, "");
  return user && /^[\w.]+$/.test(user) ? `@${user}` : null;
}
