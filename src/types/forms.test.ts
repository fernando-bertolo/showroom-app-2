import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { leadFormSchema } from "./contact";
import { financingFormSchema } from "./financing";
import { sellFormSchema } from "./sell";

const lead = { name: "Ana", phone: "(11) 98888-7777", message: "Olá" };
const financing = {
  veiculoPublicId: "carro-1",
  entrada: "10.000",
  parcelas: "48",
  nome: "Ana Souza",
  cpf: "529.982.247-25",
  nascimento: "1990-05-10",
  celular: "(11) 98888-7777",
  rendaMensal: "5.000",
};
const sell = {
  marca: "Honda",
  modelo: "Civic",
  ano: "2020",
  versao: "EXL",
  km: "35000",
  cambio: "CVT",
  estado: "bom",
  unicoDono: "sim",
  docOk: "sim",
  nome: "Ana",
  telefone: "11988887777",
  cidade: "Santos",
};

type Parsed = { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } };

/** Mensagem do campo, ou undefined quando ele é aceito. */
function messageFor(result: Parsed, field: string): string | undefined {
  return result.error?.issues.find((issue) => issue.path[0] === field)?.message;
}

describe("limites dos formulários iguais aos da API", () => {
  it("aceita os pedidos comuns", () => {
    expect(leadFormSchema.safeParse(lead).success).toBe(true);
    expect(financingFormSchema.safeParse(financing).success).toBe(true);
    expect(sellFormSchema.safeParse(sell).success).toBe(true);
  });

  it.each([
    ["name", "x".repeat(121), "Use até 120 caracteres"],
    ["message", "x".repeat(2001), "Use até 2.000 caracteres"],
  ])("interesse: %s acima do limite", (field, value, message) => {
    expect(messageFor(leadFormSchema.safeParse({ ...lead, [field]: value }), field)).toBe(message);
  });

  it.each([
    ["parcelas", "121", "Informe de 1 a 120 parcelas"],
    ["parcelas", "0", "Informe de 1 a 120 parcelas"],
    ["entrada", "99.999.999.999", "Valor alto demais"],
    ["rendaMensal", "99.999.999.999", "Valor alto demais"],
    ["nome", "x".repeat(121), "Use até 120 caracteres"],
    ["cargoFuncao", "x".repeat(121), "Use até 120 caracteres"],
  ])("financiamento: %s = %s", (field, value, message) => {
    const result = financingFormSchema.safeParse({ ...financing, [field]: value });
    expect(messageFor(result, field)).toBe(message);
  });

  it("financiamento: aceita 1 e 120 parcelas", () => {
    for (const parcelas of ["1", "120"]) {
      expect(financingFormSchema.safeParse({ ...financing, parcelas }).success).toBe(true);
    }
  });

  it.each([
    ["ano", "1899", "Ano inválido, ex: 2022"],
    ["ano", "2101", "Ano inválido, ex: 2022"],
    ["km", "9999999999", "Quilometragem alta demais"],
    ["precoDesejado", "99999999999", "Valor alto demais"],
    ["marca", "x".repeat(81), "Use até 80 caracteres"],
    ["modelo", "x".repeat(121), "Use até 120 caracteres"],
    ["versao", "x".repeat(121), "Use até 120 caracteres"],
    ["nome", "x".repeat(121), "Use até 120 caracteres"],
    ["cidade", "x".repeat(121), "Use até 120 caracteres"],
  ])("venda: %s = %s", (field, value, message) => {
    expect(messageFor(sellFormSchema.safeParse({ ...sell, [field]: value }), field)).toBe(message);
  });
});

describe("telefone dos pedidos", () => {
  const phoneOf = {
    interesse: (v: string) => leadFormSchema.safeParse({ ...lead, phone: v }),
    financiamento: (v: string) => financingFormSchema.safeParse({ ...financing, celular: v }),
    venda: (v: string) => sellFormSchema.safeParse({ ...sell, telefone: v }),
  };
  const field = { interesse: "phone", financiamento: "celular", venda: "telefone" } as const;
  const forms = ["interesse", "financiamento", "venda"] as const;

  it.each([
    ["(11) 98888-7777", "(11) 98888-7777"],
    ["11988887777", "(11) 98888-7777"],
    ["+55 11 98888-7777", "(11) 98888-7777"],
    ["+55 (11) 98888-7777", "(11) 98888-7777"],
    ["5511988887777", "(11) 98888-7777"],
    ["11 9 8888-7777", "(11) 98888-7777"],
    ["1133334444", "(11) 3333-4444"],
    ["+55 11 3333-4444", "(11) 3333-4444"],
    // 55 também é DDD (Santa Maria, RS).
    ["55 99999-8888", "(55) 99999-8888"],
    ["+55 55 99999-8888", "(55) 99999-8888"],
  ])("aceita %s", (typed, sent) => {
    for (const form of forms) {
      const result = phoneOf[form](typed);
      expect((result.data as Record<string, unknown> | undefined)?.[field[form]]).toBe(sent);
    }
  });

  it.each([
    "00000000000",
    "0000000000",
    "11111111111",
    "01988887777",
    "10988887777",
    "119888877778",
    "+1 415 555 2671",
    "11 98888-7777 ramal 2",
  ])("recusa %s", (typed) => {
    for (const form of forms) {
      expect(messageFor(phoneOf[form](typed), field[form])).toBe(
        "Telefone inválido, ex: (11) 99999-9999",
      );
    }
  });
});

describe("venda: escolhas obrigatórias", () => {
  it.each([
    ["cambio", "Escolha o câmbio"],
    ["estado", "Escolha o estado geral"],
    ["unicoDono", "Informe se é único dono"],
    ["docOk", "Informe a situação da documentação"],
  ])("%s sem escolha tem mensagem em português", (name, message) => {
    const result = sellFormSchema.safeParse({ ...sell, [name]: undefined });
    expect(messageFor(result, name)).toBe(message);
  });
});

describe("financiamento: dados impossíveis", () => {
  const check = (values: object, name: string) =>
    messageFor(financingFormSchema.safeParse({ ...financing, ...values }), name);

  it.each(["529.982.247-25", "52998224725", "111.444.777-35"])("aceita o CPF %s", (cpf) => {
    expect(check({ cpf }, "cpf")).toBeUndefined();
  });

  it.each(["111.111.111-11", "000.000.000-00", "529.982.247-26", "123.456.789-00"])(
    "recusa o CPF %s",
    (cpf) => {
      expect(check({ cpf }, "cpf")).toBe("CPF inválido, confira os números");
    },
  );

  describe("nascimento", () => {
    beforeEach(() => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date(2026, 11, 22, 12));
    });
    afterEach(() => {
      vi.useRealTimers();
    });

    it.each(["2008-12-22", "1990-05-10", "1930-01-01", "1992-02-29"])("aceita %s", (nascimento) => {
      expect(check({ nascimento }, "nascimento")).toBeUndefined();
    });

    it.each([
      ["2030-01-01", "Data inválida"],
      ["2026-12-23", "Data inválida"],
      ["1899-12-31", "Data inválida"],
      ["1990-02-30", "Data inválida"],
      ["", "Data inválida"],
      ["2008-12-23", "É preciso ter 18 anos ou mais"],
      ["2025-06-01", "É preciso ter 18 anos ou mais"],
    ])("recusa %j", (nascimento, message) => {
      expect(check({ nascimento }, "nascimento")).toBe(message);
    });
  });

  describe("entrada", () => {
    const MESSAGE = "A entrada precisa ser menor que o valor do veículo";

    it.each([
      ["0", "59900"],
      ["59.899", "59900"],
      ["59.900", "59900.5"],
      ["99.999", ""],
    ])("aceita %s para um carro de %j", (entrada, veiculoValor) => {
      expect(check({ entrada, veiculoValor }, "entrada")).toBeUndefined();
    });

    it.each([
      ["59.900", "59900"],
      ["80.000", "59900"],
    ])("recusa %s para um carro de %s", (entrada, veiculoValor) => {
      expect(check({ entrada, veiculoValor }, "entrada")).toBe(MESSAGE);
    });

    it("avisa já no passo 1, com o resto da ficha em branco", () => {
      const step1 = { veiculoPublicId: "carro-1", veiculoValor: "59900", entrada: "80.000" };
      const blank = { parcelas: "48", nome: "", cpf: "", nascimento: "", celular: "", rendaMensal: "" };
      expect(messageFor(financingFormSchema.safeParse({ ...step1, ...blank }), "entrada")).toBe(MESSAGE);
    });
  });
});
