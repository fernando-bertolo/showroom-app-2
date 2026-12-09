import { describe, expect, it } from "vitest";

import { differentialItems } from "./differentials";

describe("differentialItems", () => {
  it("usa a ordem canônica e ignora código desconhecido e repetido", () => {
    const items = differentialItems(["GARANTIA", "ACEITA_TROCA", "GARANTIA", "XYZ"], 6);
    expect(items.map((i) => i.code)).toEqual(["ACEITA_TROCA", "GARANTIA"]);
    expect(items[1].title).toBe("Garantia de 6 meses");
  });

  it("garantia de 1 mês no singular", () => {
    expect(differentialItems(["GARANTIA"], 1)[0].title).toBe("Garantia de 1 mês");
  });

  it("garantia sem prazo", () => {
    expect(differentialItems(["GARANTIA"], null)[0].title).toBe("Garantia");
  });

  it("sem dados devolve lista vazia", () => {
    expect(differentialItems(null, null)).toEqual([]);
    expect(differentialItems(undefined, undefined)).toEqual([]);
  });
});
