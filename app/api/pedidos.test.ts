import { NextRequest } from "next/server";

import { afterEach, describe, expect, it, vi } from "vitest";

import { POST as postFinancing } from "./financing-requests/route";
import { POST as postSell } from "./sell-offers/route";

afterEach(() => vi.unstubAllGlobals());

/** Body que a rota repassa à API. */
async function forwarded(post: typeof postSell, body: object): Promise<Record<string, unknown>> {
  const api = vi.fn(async (_url: string, _init: RequestInit) => Response.json({ protocol: "1" }));
  vi.stubGlobal("fetch", api);
  const res = await post(
    new NextRequest("http://loja.localhost/api", { method: "POST", body: JSON.stringify(body) }),
  );
  expect(res.status).toBe(200);
  return JSON.parse(api.mock.calls[0]![1].body as string) as Record<string, unknown>;
}

const customer = { customerName: "Ana", customerPhone: "(11) 98888-7777" };

describe("rotas dos pedidos do site", () => {
  it("financiamento: repassa entrada e renda zero", async () => {
    const body = await forwarded(postFinancing, { ...customer, downPayment: 0, monthlyIncome: 0 });
    expect(body).toMatchObject({ downPayment: 0, monthlyIncome: 0 });
  });

  it("venda: repassa 0 km", async () => {
    const vehicle = { brand: "Honda", model: "Civic", modelYear: 2026 };
    const body = await forwarded(postSell, { ...customer, ...vehicle, mileage: 0 });
    expect(body).toMatchObject({ mileage: 0, modelYear: 2026 });
  });

  it("descarta negativo, texto e zero onde zero não faz sentido", async () => {
    const financing = await forwarded(postFinancing, {
      ...customer,
      downPayment: -1,
      monthlyIncome: "5000",
      installments: 0,
    });
    expect(financing).not.toHaveProperty("downPayment");
    expect(financing).not.toHaveProperty("monthlyIncome");
    expect(financing).not.toHaveProperty("installments");
  });
});
