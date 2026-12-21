import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";

import { middleware } from "./middleware";

/** O que o Next repassa ao app: cabeçalhos `x-middleware-request-*` da resposta. */
function forwarded(res: Response, name: string): string | null {
  return res.headers.get(`x-middleware-request-${name}`);
}

function req(url: string, headers?: Record<string, string>) {
  const u = new URL(url);
  return new NextRequest(url, { headers: { host: u.host, ...headers } });
}

describe("middleware: x-preview-template", () => {
  it("?modelo válido (caixa mista) é repassado em maiúsculo", async () => {
    const res = await middleware(req("http://carstock-sp.localhost:3001/?modelo=Premium"));
    expect(forwarded(res, "x-preview-template")).toBe("PREMIUM");
    expect(forwarded(res, "x-branch-slug")).toBe("carstock-sp");
  });

  it("?modelo de um modelo que saiu (noite, galeria, loja) não passa adiante", async () => {
    for (const old of ["noite", "galeria", "loja"]) {
      const res = await middleware(req(`http://carstock-sp.localhost:3001/?modelo=${old}`));
      expect(forwarded(res, "x-preview-template")).toBeNull();
    }
  });

  it("?modelo inválido não passa adiante", async () => {
    const res = await middleware(req("http://carstock-sp.localhost:3001/?modelo=xyz"));
    expect(forwarded(res, "x-preview-template")).toBeNull();
  });

  it("cabeçalho vindo do cliente sem ?modelo é descartado", async () => {
    const res = await middleware(
      req("http://carstock-sp.localhost:3001/", { "x-preview-template": "PREMIUM" }),
    );
    expect(forwarded(res, "x-preview-template")).toBeNull();
  });

  it("cabeçalho do cliente não vale com ?modelo inválido", async () => {
    const res = await middleware(
      req("http://carstock-sp.localhost:3001/?modelo=xyz", { "x-preview-template": "PREMIUM" }),
    );
    expect(forwarded(res, "x-preview-template")).toBeNull();
  });
});
