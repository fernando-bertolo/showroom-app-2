import { NextResponse, type NextRequest } from "next/server";

import { resolveSlugByCustomDomain } from "@/lib/customDomain";
import { PREVIEW_TEMPLATE_HEADER, parseTemplateParam } from "@/lib/template";
import { defaultSlug, deriveSlugFromHost, legacyRedirectHost } from "@/lib/tenant";

/**
 * Multi-tenant por Host: subdomínio {slug}.byeauto.com.br ou
 * {slug}.revintz.com.br (ou
 * {slug}.localhost:3001 em dev) e domínio próprio do lojista
 * (ex: minhaloja.com.br, resolvido via API com cache). O slug resolvido é
 * propagado para server components e route handlers via `x-branch-slug`.
 */
export async function middleware(request: NextRequest) {
  const host = request.headers.get("host");

  // loja.byeauto.com.br → loja.revintz.com.br (301, mesmo caminho e busca), para o
  // Google juntar tudo no endereço oficial. /api/ fica de fora: um POST de
  // formulário redirecionado viraria GET.
  const officialHost = legacyRedirectHost(host);
  if (officialHost && !request.nextUrl.pathname.startsWith("/api/")) {
    const url = request.nextUrl.clone();
    url.protocol = "https:";
    url.host = officialHost;
    url.port = "";
    return NextResponse.redirect(url, 301);
  }
  const slug =
    deriveSlugFromHost(host) ??
    (await resolveSlugByCustomDomain(host)) ??
    defaultSlug();

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-branch-slug", slug);

  // Pré-visualização de modelo: nunca confia no cabeçalho vindo do cliente;
  // só repassa o valor de um ?modelo= válido.
  requestHeaders.delete(PREVIEW_TEMPLATE_HEADER);
  const preview = parseTemplateParam(request.nextUrl.searchParams.get("modelo"));
  if (preview) requestHeaders.set(PREVIEW_TEMPLATE_HEADER, preview);

  return NextResponse.next({
    request: { headers: requestHeaders },
  });
}

export const config = {
  // Tudo, exceto assets estáticos do Next e arquivos públicos comuns.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|logo.svg|logo-mark.svg).*)"],
};
