import { afterEach, describe, expect, it, vi } from "vitest";

import { getAllVehicles } from "./api";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: vi.fn() }));

/** API falsa com `total` carros, 60 por página, como a de verdade. */
function mockStock(total: number, failingPage?: number) {
  const fetchMock = vi.fn(async (url: string) => {
    const params = new URL(url).searchParams;
    const page = Number(params.get("page") ?? 0);
    if (page === failingPage) return new Response("{}", { status: 500 });
    const size = Math.min(Number(params.get("size")), 60);
    const content = Array.from({ length: Math.max(0, Math.min(size, total - page * size)) }, (_, i) => ({
      publicId: `carro-${page * size + i + 1}`,
      brandName: "FIAT",
      modelName: "ARGO",
    }));
    const metadata = { page, size, totalElements: total, totalPages: Math.ceil(total / size) };
    return Response.json({ content, metadata });
  });
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(console, "error").mockImplementation(() => {});
  return fetchMock;
}

describe("getAllVehicles", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("traz todos os carros de uma loja com mais de 60, na ordem e sem repetir", async () => {
    mockStock(130);
    const vehicles = await getAllVehicles("loja", "price_asc");
    expect(vehicles.map((v) => v.publicId)).toEqual(
      Array.from({ length: 130 }, (_, i) => `carro-${i + 1}`),
    );
  });

  it("faz uma busca só quando cabe em uma página", async () => {
    const fetchMock = mockStock(12);
    expect(await getAllVehicles("loja", "price_asc")).toHaveLength(12);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("uma página que falha não derruba as outras", async () => {
    mockStock(130, 1);
    expect(await getAllVehicles("loja", "price_asc")).toHaveLength(70);
  });

  it("API fora do ar: lista vazia", async () => {
    mockStock(130, 0);
    expect(await getAllVehicles("loja", "price_asc")).toEqual([]);
  });
});
