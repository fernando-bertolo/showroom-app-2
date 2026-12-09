/**
 * Resolução do tenant (slug da loja) a partir do Host.
 * Sem imports de runtime — usável no middleware (edge) e em route handlers.
 */

const RESERVED_SUBDOMAINS = new Set(["www", "api", "app", "site"]);

// Domínios raiz das vitrines (CSV). Os dois valem durante a migração
// Bye Auto -> Revintz.
function rootDomains(): string[] {
  const raw = process.env.NEXT_PUBLIC_SHOWROOM_ROOT_DOMAIN || "byeauto.com.br,revintz.com.br";
  return raw
    .split(",")
    .map((domain) => domain.trim().toLowerCase())
    .filter(Boolean);
}

/**
 * Domínio raiz oficial das vitrines (precisa estar entre os domínios raiz). A
 * mesma loja responde em {slug}.byeauto.com.br e {slug}.revintz.com.br; o
 * oficial é o que vai no canônico e para onde os outros redirecionam.
 */
export function canonicalRootDomain(): string {
  return (process.env.NEXT_PUBLIC_SHOWROOM_CANONICAL_DOMAIN || "revintz.com.br").toLowerCase();
}

/**
 * Host oficial para onde um subdomínio de vitrine em outro domínio raiz
 * (ex.: loja.byeauto.com.br) deve redirecionar: "loja.revintz.com.br". null
 * quando já é o oficial, não é subdomínio de vitrine, é localhost, ou o
 * redirecionamento está desligado (SHOWROOM_REDIRECT_LEGACY_DOMAIN=false).
 */
export function legacyRedirectHost(host: string | null | undefined): string | null {
  if (process.env.SHOWROOM_REDIRECT_LEGACY_DOMAIN === "false") return null;
  const canonical = canonicalRootDomain();
  if (!rootDomains().includes(canonical)) return null;

  const hostname = host?.split(":")[0]?.toLowerCase() ?? "";
  const slug = deriveSlugFromHost(hostname);
  if (!slug || hostname === `${slug}.${canonical}` || hostname.endsWith(".localhost")) {
    return null;
  }
  return `${slug}.${canonical}`;
}

export function defaultSlug(): string {
  return process.env.DEFAULT_BRANCH_SLUG || "carstock-sp";
}

/**
 * Extrai o slug de um host `{slug}.{ROOT_DOMAIN}` (qualquer um dos domínios
 * raiz, ou `{slug}.localhost` em dev). Retorna null quando o host não carrega um subdomínio de vitrine.
 */
export function deriveSlugFromHost(host: string | null | undefined): string | null {
  if (!host) return null;
  const hostname = host.split(":")[0]?.toLowerCase() ?? "";

  for (const base of [...rootDomains(), "localhost"]) {
    if (hostname.endsWith(`.${base}`)) {
      const sub = hostname.slice(0, -(base.length + 1));
      if (sub && !sub.includes(".") && !RESERVED_SUBDOMAINS.has(sub)) {
        return sub;
      }
      return null;
    }
  }
  return null;
}

/** Slug do host ou fallback de dev (DEFAULT_BRANCH_SLUG). */
export function resolveSlug(host: string | null | undefined): string {
  return deriveSlugFromHost(host) ?? defaultSlug();
}
