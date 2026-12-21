import { describe, expect, it } from "vitest";

import { withPreviewParam } from "./previewLink";

describe("withPreviewParam", () => {
  it("acrescenta o modelo a um caminho simples", () => {
    expect(withPreviewParam("/", "PREMIUM")).toBe("/?modelo=PREMIUM");
    expect(withPreviewParam("/estoque", "PREMIUM")).toBe("/estoque?modelo=PREMIUM");
  });

  it("preserva a query existente", () => {
    expect(withPreviewParam("/estoque?brand=Fiat&page=2", "CLARO")).toBe(
      "/estoque?brand=Fiat&page=2&modelo=CLARO",
    );
  });

  it("preserva o hash, com ou sem query", () => {
    expect(withPreviewParam("/veiculo/1#fotos", "IMPACTO")).toBe("/veiculo/1?modelo=IMPACTO#fotos");
    expect(withPreviewParam("/estoque?a=1#x", "IMPACTO")).toBe("/estoque?a=1&modelo=IMPACTO#x");
  });

  it("não mexe em quem já tem modelo", () => {
    expect(withPreviewParam("/?modelo=CLARO", "PREMIUM")).toBe("/?modelo=CLARO");
    expect(withPreviewParam("/estoque?x=1&modelo=PADRAO#h", "PREMIUM")).toBe(
      "/estoque?x=1&modelo=PADRAO#h",
    );
  });

  it("deixa externos e esquemas especiais como estão", () => {
    for (const href of [
      "https://example.com/a",
      "//example.com/a",
      "mailto:a@b.com",
      "tel:1199999",
      "https://wa.me/5511999998888?text=oi",
      "whatsapp://send?phone=1",
      "#topo",
      "",
    ]) {
      expect(withPreviewParam(href, "PREMIUM")).toBe(href);
    }
  });
});
