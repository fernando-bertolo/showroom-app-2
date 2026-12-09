import "server-only";

import { headers } from "next/headers";

import { canonicalRootDomain, deriveSlugFromHost } from "@/lib/tenant";

/**
 * Origem canônica da vitrine atual (sem barra no fim). A mesma loja responde
 * em vários endereços; o canônico diz ao Google qual é o oficial (senão ele vê
 * conteúdo duplicado e divide a relevância).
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
