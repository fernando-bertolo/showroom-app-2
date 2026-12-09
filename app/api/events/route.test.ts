import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { POST } from "./route";

function req(body: unknown, headers: Record<string, string> = {}) {
  return new NextRequest("http://loja.localhost/api/events", {
    method: "POST",
    headers: { host: "loja.localhost", "x-branch-slug": "loja", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

describe("POST /api/events", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("repassa para a API com IP e agente e responde 204", async () => {
    const fetchMock = vi.fn(() => Promise.resolve(new Response(null, { status: 204 })));
    vi.stubGlobal("fetch", fetchMock);
    const res = await POST(
      req(
        { type: "VEHICLE_VIEW", vehiclePublicId: "abc", source: "GOOGLE" },
        { "x-forwarded-for": "1.2.3.4, 10.0.0.1", "x-real-ip": "9.9.9.9", "user-agent": "UA/1" },
      ),
    );
    expect(res.status).toBe(204);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toMatch(/\/showroom\/loja\/events$/);
    const headers = init.headers as Record<string, string>;
    expect(headers["X-Visitor-Ip"]).toBe("1.2.3.4");
    expect(headers["X-Visitor-Agent"]).toBe("UA/1");
    expect(JSON.parse(init.body as string)).toEqual({
      type: "VEHICLE_VIEW",
      vehiclePublicId: "abc",
      source: "GOOGLE",
    });
  });

  it("usa x-real-ip quando não há x-forwarded-for", async () => {
    const fetchMock = vi.fn(() => Promise.resolve(new Response(null, { status: 204 })));
    vi.stubGlobal("fetch", fetchMock);
    await POST(req({ type: "VISIT" }, { "x-real-ip": "9.9.9.9" }));
    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect((init.headers as Record<string, string>)["X-Visitor-Ip"]).toBe("9.9.9.9");
  });

  it("erro da API vira 204", async () => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.resolve(new Response("x", { status: 500 }))));
    expect((await POST(req({ type: "VISIT" }))).status).toBe(204);
  });

  it("fetch rejeitado vira 204", async () => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.reject(new Error("rede"))));
    expect((await POST(req({ type: "VISIT" }))).status).toBe(204);
  });

  it.each([
    ["JSON inválido", "{nao-json"],
    ["tipo desconhecido", { type: "XYZ" }],
    ["origem desconhecida", { type: "VISIT", source: "TIKTOK" }],
  ])("%s → 400 sem chamar a API", async (_nome, body) => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    expect((await POST(req(body))).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
