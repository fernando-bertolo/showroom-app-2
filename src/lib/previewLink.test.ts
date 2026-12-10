import { describe, expect, it } from "vitest";

import { withPreviewParam } from "./previewLink";

describe("withPreviewParam", () => {
  it("acrescenta o modelo a um caminho simples", () => {
    expect(withPreviewParam("/", "NOITE")).toBe("/?modelo=NOITE");
    expect(withPreviewParam("/estoque", "NOITE")).toBe("/estoque?modelo=NOITE");
  });

  it("preserva a query existente", () => {
    expect(withPreviewParam("/estoque?brand=Fiat&page=2", "LOJA")).toBe(
      "/estoque?brand=Fiat&page=2&modelo=LOJA",
    );
  });

  it("preserva o hash, com ou sem query", () => {
    expect(withPreviewParam("/veiculo/1#fotos", "GALERIA")).toBe("/veiculo/1?modelo=GALERIA#fotos");
    expect(withPreviewParam("/estoque?a=1#x", "GALERIA")).toBe("/estoque?a=1&modelo=GALERIA#x");
  });

  it("não mexe em quem já tem modelo", () => {
    expect(withPreviewParam("/?modelo=LOJA", "NOITE")).toBe("/?modelo=LOJA");
    expect(withPreviewParam("/estoque?x=1&modelo=PADRAO#h", "NOITE")).toBe(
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
      expect(withPreviewParam(href, "NOITE")).toBe(href);
    }
  });
});
