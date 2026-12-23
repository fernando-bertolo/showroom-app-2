import { describe, expect, it } from "vitest";

import { buildSkinCss } from "./skin";

describe("buildSkinCss", () => {
  it("sem cores da loja não sobrescreve nada (vale a cor do modelo)", () => {
    expect(buildSkinCss(null, null)).toBeNull();
    expect(buildSkinCss("azul", "")).toBeNull();
  });

  it("a cor da loja vence o tema do modelo e ganha texto legível", () => {
    const css = buildSkinCss("#0a2540", null) ?? "";
    // `:root[data-modelo]` tem mais especificidade que `html[data-modelo="…"]` dos temas.
    expect(css).toContain(":root, :root[data-modelo], .dark {");
    expect(css).toContain("--primary: #0a2540;");
    expect(css).toContain("--primary-foreground: #ffffff;");
    expect(buildSkinCss("#f5d90a", null)).toContain("--primary-foreground: #1c1c21;");
  });
});
