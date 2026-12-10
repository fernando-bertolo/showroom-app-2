import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { StoreGuarantees } from "./StoreGuarantees";

describe("StoreGuarantees", () => {
  it("sem diferenciais não renderiza nada", () => {
    expect(renderToStaticMarkup(<StoreGuarantees differentials={[]} warrantyMonths={null} />)).toBe("");
    expect(renderToStaticMarkup(<StoreGuarantees differentials={undefined} warrantyMonths={3} />)).toBe("");
  });

  it("mostra só o que a loja marcou, com o prazo informado", () => {
    const html = renderToStaticMarkup(
      <StoreGuarantees differentials={["GARANTIA", "FINANCIAMENTO"]} warrantyMonths={6} />,
    );
    expect(html).toContain("Garantia de 6 meses");
    expect(html).toContain("Financiamento");
    expect(html).not.toContain("Vistoria");
    expect(html).not.toContain("Laudo");
    expect(html).not.toContain("3 meses");
  });
});
