import "server-only";

import { headers } from "next/headers";

import { deriveSlugFromHost } from "@/lib/tenant";

/**
 * Domínio raiz oficial das vitrines. A mesma loja responde em
 * {slug}.byeauto.com.br, {slug}.revintz.com.br e no domínio próprio; o
 * endereço canônico diz ao Google qual é o oficial (senão ele vê conteúdo
 * duplicado e divide a relevância).
 */
function canonicalRootDomain(): string {
  return (process.env.NEXT_PUBLIC_SHOWROOM_CANONICAL_DOMAIN || "revintz.com.br").toLowerCase();
}

/**
 * Origem canônica da vitrine atual (sem barra no fim):
 * - subdomínio de vitrine (byeauto ou revintz) → https://{slug}.{domínio oficial};
 * - domínio próprio da loja → ele mesmo;
 * - localhost (dev) → o próprio host em http.
 */
export async function getSiteOrigin(): Promise<string> {
  const h = await headers();
  const host = (h.get("host") ?? "localhost:3001").toLowerCase();
  const hostname = host.split(":")[0] ?? "";

  if (hostname === "localhost" || hostname.endsWith(".localhost") || hostname.startsWith("127.")) {
    return `http://${host}`;
  }
  const subdomainSlug = deriveSlugFromHost(host);
  if (subdomainSlug) {
    return `https://${subdomainSlug}.${canonicalRootDomain()}`;
  }
  return `https://${hostname}`;
}
