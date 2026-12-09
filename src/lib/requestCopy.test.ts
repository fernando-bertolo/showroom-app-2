import { describe, expect, it } from "vitest";

import {
  FINANCING_INTRO,
  NEXT_STEP_LABEL,
  NEXT_STEP_VALUE,
  SELL_INTRO,
  financingSuccess,
  sellSuccess,
} from "./requestCopy";

const PROMISES = ["melhores condições", "sem compromisso", "24h", "à vista", "garantia", "em breve", "resposta em"];

describe("textos de financiamento e venda", () => {
  it("não prometem prazo nem condição", () => {
    const all = [
      FINANCING_INTRO,
      SELL_INTRO,
      NEXT_STEP_LABEL,
      NEXT_STEP_VALUE,
      financingSuccess("Fiat Argo"),
      financingSuccess(null),
      sellSuccess("Fiat", "Argo", 2020),
    ].join(" | ").toLowerCase();
    for (const p of PROMISES) expect(all, p).not.toContain(p);
    expect(all).not.toContain("consultor");
  });

  it("financiamento: frase completa, com e sem veículo", () => {
    expect(financingSuccess("Fiat Argo")).toBe(
      "A loja vai analisar sua simulação para o Fiat Argo e entrar em contato com as condições de financiamento.",
    );
    expect(financingSuccess("")).not.toContain("para o ");
  });

  it("venda: cita o carro", () => {
    expect(sellSuccess("Fiat", "Argo", 2020)).toBe(
      "A loja vai analisar seu Fiat Argo 2020 e entrar em contato com uma proposta.",
    );
  });
});
