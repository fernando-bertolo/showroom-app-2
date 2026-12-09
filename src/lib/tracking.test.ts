import { afterEach, describe, expect, it, vi } from "vitest";

import {
  classifySource,
  isContactCountedOn,
  sendEvent,
  staffFlagFromSearch,
} from "./tracking";

const HOST = "loja.revintz.com.br";

describe("classifySource", () => {
  it("?origem válido ganha do referrer", () => {
    expect(classifySource("?origem=instagram", "https://www.google.com/", HOST)).toBe("INSTAGRAM");
    expect(classifySource("?origem=whatsapp", "", HOST)).toBe("WHATSAPP");
  });
  it("?origem desconhecido cai no referrer", () => {
    expect(classifySource("?origem=xyz", "https://l.instagram.com/x", HOST)).toBe("INSTAGRAM");
  });
  it("classifica pelo referrer", () => {
    expect(classifySource("", "https://l.instagram.com/", HOST)).toBe("INSTAGRAM");
    expect(classifySource("", "https://m.facebook.com/", HOST)).toBe("FACEBOOK");
    expect(classifySource("", "https://lm.facebook.com/", HOST)).toBe("FACEBOOK");
    expect(classifySource("", "https://www.google.com.br/", HOST)).toBe("GOOGLE");
    expect(classifySource("", "https://outro.com.br/", HOST)).toBe("OTHER_SITE");
  });
  it("referrer do próprio host ou vazio é DIRECT", () => {
    expect(classifySource("", `https://${HOST}/veiculo/x`, HOST)).toBe("DIRECT");
    expect(classifySource("", "", HOST)).toBe("DIRECT");
  });
});

describe("isContactCountedOn", () => {
  it("não conta em /vender", () => {
    expect(isContactCountedOn("/vender")).toBe(false);
    expect(isContactCountedOn("/vender/obrigado")).toBe(false);
    expect(isContactCountedOn("/veiculo/x")).toBe(true);
    expect(isContactCountedOn("/")).toBe(true);
  });
});

describe("staffFlagFromSearch", () => {
  it("lê ?equipe", () => {
    expect(staffFlagFromSearch("?equipe=1")).toBe("on");
    expect(staffFlagFromSearch("?equipe=0")).toBe("off");
    expect(staffFlagFromSearch("?equipe=2")).toBeNull();
    expect(staffFlagFromSearch("")).toBeNull();
  });
});

function stubBrowser(opts: {
  origem?: string;
  equipe?: string;
  beacon?: boolean;
  throwStorage?: boolean;
}) {
  const store = (v?: string) => ({
    getItem: vi.fn(() => {
      if (opts.throwStorage) throw new Error("bloqueado");
      return v ?? null;
    }),
  });
  const sendBeacon = vi.fn(() => true);
  const fetchMock = vi.fn(() => Promise.resolve(new Response(null, { status: 204 })));
  vi.stubGlobal("sessionStorage", store(opts.origem));
  vi.stubGlobal("localStorage", store(opts.equipe));
  vi.stubGlobal("navigator", opts.beacon === false ? {} : { sendBeacon });
  vi.stubGlobal("fetch", fetchMock);
  return { sendBeacon, fetchMock };
}

describe("sendEvent", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("envia via sendBeacon com origem e veículo", async () => {
    const { sendBeacon, fetchMock } = stubBrowser({ origem: "GOOGLE" });
    sendEvent("VEHICLE_VIEW", { vehiclePublicId: "abc" });
    expect(sendBeacon).toHaveBeenCalledTimes(1);
    const [url, blob] = sendBeacon.mock.calls[0] as unknown as [string, Blob];
    expect(url).toBe("/api/events");
    expect(JSON.parse(await blob.text())).toEqual({
      type: "VEHICLE_VIEW",
      vehiclePublicId: "abc",
      source: "GOOGLE",
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("usa fetch keepalive sem sendBeacon ou quando ele recusa", () => {
    const a = stubBrowser({ beacon: false });
    sendEvent("VISIT");
    expect(a.fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = a.fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("/api/events");
    expect(init.keepalive).toBe(true);
    expect(init.method).toBe("POST");

    vi.unstubAllGlobals();
    const b = stubBrowser({});
    b.sendBeacon.mockReturnValue(false);
    sendEvent("VISIT");
    expect(b.fetchMock).toHaveBeenCalledTimes(1);
  });

  it("pula quando é equipe", () => {
    const { sendBeacon, fetchMock } = stubBrowser({ equipe: "1" });
    sendEvent("VISIT");
    expect(sendBeacon).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("nunca lança (SSR, storage bloqueado, origem inválida ignorada)", () => {
    expect(() => sendEvent("VISIT")).not.toThrow();
    const { sendBeacon } = stubBrowser({ throwStorage: true });
    expect(() => sendEvent("VISIT")).not.toThrow();
    expect(sendBeacon).toHaveBeenCalledTimes(1);
  });

  it("ignora origem inválida no storage", async () => {
    const { sendBeacon } = stubBrowser({ origem: "LIXO" });
    sendEvent("VISIT");
    const [, blob] = sendBeacon.mock.calls[0] as unknown as [string, Blob];
    expect(JSON.parse(await blob.text())).toEqual({ type: "VISIT" });
  });
});
