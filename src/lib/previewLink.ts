/**
 * Acrescenta `?modelo=` a um link interno (começa com "/", não "//"), mantendo
 * os demais parâmetros e o hash. Links externos, mailto, tel, WhatsApp, só com
 * hash e os que já têm `modelo` ficam como estão.
 */
export function withPreviewParam(href: string, modelo: string): string {
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  const hashAt = href.indexOf("#");
  const beforeHash = hashAt === -1 ? href : href.slice(0, hashAt);
  const hash = hashAt === -1 ? "" : href.slice(hashAt);
  const queryAt = beforeHash.indexOf("?");
  const path = queryAt === -1 ? beforeHash : beforeHash.slice(0, queryAt);
  const params = new URLSearchParams(queryAt === -1 ? "" : beforeHash.slice(queryAt + 1));
  if (params.has("modelo")) return href;
  params.set("modelo", modelo);
  return `${path}?${params.toString()}${hash}`;
}
