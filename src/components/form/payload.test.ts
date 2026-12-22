import { describe, expect, it } from "vitest";

import { toPayload as toFinancingPayload } from "@/components/financing/FinancingForm";
import { toPayload as toSellPayload } from "@/components/sell/SellCarForm";

import type { FinancingFormValues } from "@/types/financing";
import type { SellFormValues } from "@/types/sell";

const financing: FinancingFormValues = {
  veiculoPublicId: "carro-1",
  veiculoNome: "Onix",
  veiculoValor: "59900",
  entrada: "10.000",
  parcelas: "48",
  nome: "Ana Souza",
  cpf: "529.982.247-25",
  nascimento: "1990-05-10",
  celular: "(11) 98888-7777",
  rendaMensal: "5.000",
};
const sell: SellFormValues = {
  marca: "Honda",
  modelo: "Civic",
  ano: "2026",
  versao: "EXL",
  km: "35000",
  cambio: "CVT",
  estado: "bom",
  unicoDono: "sim",
  docOk: "sim",
  nome: "Ana",
  telefone: "(11) 98888-7777",
  cidade: "Santos",
};

describe("valores enviados nos pedidos", () => {
  it("financiamento: envia os valores digitados", () => {
    expect(toFinancingPayload(financing)).toMatchObject({
      vehiclePrice: 59900,
      downPayment: 10000,
      monthlyIncome: 5000,
    });
  });

  it("financiamento: entrada e renda zero vão como 0", () => {
    expect(toFinancingPayload({ ...financing, entrada: "0", rendaMensal: "0" })).toMatchObject({
      downPayment: 0,
      monthlyIncome: 0,
    });
  });

  it("financiamento: preço com centavos não perde o ponto", () => {
    expect(toFinancingPayload({ ...financing, veiculoValor: "59900.5" }).vehiclePrice).toBe(59900.5);
  });

  it("financiamento: sem preço do veículo, não envia", () => {
    expect(toFinancingPayload({ ...financing, veiculoValor: "" }).vehiclePrice).toBeUndefined();
  });

  it("venda: 0 km vai como 0; preço em branco não vai", () => {
    const body = toSellPayload({ ...sell, km: "0", precoDesejado: "" });
    expect(body.mileage).toBe(0);
    expect(body.askingPrice).toBeUndefined();
  });
});
