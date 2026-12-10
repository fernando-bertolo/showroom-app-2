import { afterEach, describe, expect, it, vi } from "vitest";

import {
  ORIGIN_STORAGE_KEY,
  STAFF_STORAGE_KEY,
  VISIT_STORAGE_KEY,
  claimDailyVisit,
  classifySource,
  contactEventFor,
  initSession,
  isContactCountedOn,
  saoPauloDay,
  sendDailyVisit,
  sendEvent,
  staffFlagFromSearch,
} from "./tracking";

const HOST = "loja.revintz.com.br";

describe("classifySource", () => {
  it("?origem válido ganha do referrer", () => {
    expect(
      classifySource("?origem=instagram", "https://www.google.com/", HOST),
    ).toBe("INSTAGRAM");
    expect(classifySource("?origem=whatsapp", "", HOST)).toBe("WHATSAPP");
  });
  it("?origem desconhecido cai no referrer", () => {
    expect(
      classifySource("?origem=xyz", "https://l.instagram.com/x", HOST),
    ).toBe("INSTAGRAM");
  });
  it("classifica pelo referrer", () => {
    expect(classifySource("", "https://l.instagram.com/", HOST)).toBe(
      "INSTAGRAM",
    );
    expect(classifySource("", "https://m.facebook.com/", HOST)).toBe(
      "FACEBOOK",
    );
    expect(classifySource("", "https://lm.facebook.com/", HOST)).toBe(
      "FACEBOOK",
    );
    expect(classifySource("", "https://www.google.com.br/", HOST)).toBe(
      "GOOGLE",
    );
    expect(classifySource("", "https://outro.com.br/", HOST)).toBe(
      "OTHER_SITE",
    );
  });
  it("referrer do próprio host ou vazio é DIRECT", () => {
    expect(classifySource("", `https://${HOST}/veiculo/x`, HOST)).toBe(
      "DIRECT",
    );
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
  const fetchMock = vi.fn(() =>
    Promise.resolve(new Response(null, { status: 204 })),
  );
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
    const [url, init] = a.fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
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

function fakeStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  };
}

describe("initSession", () => {
  it("grava a origem na primeira página e não sobrescreve na segunda", () => {
    const session = fakeStorage();
    const local = fakeStorage();
    initSession("?origem=instagram", "", HOST, { session, local });
    expect(session.getItem(ORIGIN_STORAGE_KEY)).toBe("INSTAGRAM");
    initSession("?origem=facebook", "https://google.com/", HOST, {
      session,
      local,
    });
    expect(session.getItem(ORIGIN_STORAGE_KEY)).toBe("INSTAGRAM");
  });

  it("grava DIRECT quando não há origem nem referrer", () => {
    const session = fakeStorage();
    initSession("", "", HOST, { session, local: fakeStorage() });
    expect(session.getItem(ORIGIN_STORAGE_KEY)).toBe("DIRECT");
  });

  it("?equipe=1 marca o aparelho e ?equipe=0 remove", () => {
    const session = fakeStorage();
    const local = fakeStorage();
    initSession("?equipe=1", "", HOST, { session, local });
    expect(local.getItem(STAFF_STORAGE_KEY)).toBe("1");
    initSession("?equipe=0", "", HOST, { session, local });
    expect(local.getItem(STAFF_STORAGE_KEY)).toBeNull();
  });

  it("devolve a busca sem origem/equipe, mantendo o resto", () => {
    const s = { session: fakeStorage(), local: fakeStorage() };
    expect(initSession("?origem=google&equipe=1&marca=fiat", "", HOST, s)).toBe(
      "?marca=fiat",
    );
    expect(initSession("?origem=google", "", HOST, s)).toBe("");
    expect(initSession("?marca=fiat", "", HOST, s)).toBe("?marca=fiat");
  });

  it("não lança com storage bloqueado", () => {
    const boom = {
      getItem: () => {
        throw new Error("x");
      },
      setItem: () => {
        throw new Error("x");
      },
      removeItem: () => {
        throw new Error("x");
      },
    };
    expect(() =>
      initSession("?equipe=1", "", HOST, { session: boom, local: boom }),
    ).not.toThrow();
  });
});

describe("contactEventFor", () => {
  it("wa.me vira CONTACT_WHATSAPP e tel: vira CONTACT_PHONE", () => {
    expect(
      contactEventFor("https://wa.me/5511999999999?text=oi", "/estoque"),
    ).toBe("CONTACT_WHATSAPP");
    expect(contactEventFor("tel:+5511999999999", "/veiculo/abc")).toBe(
      "CONTACT_PHONE",
    );
  });

  it("outros links e /vender não contam", () => {
    expect(contactEventFor("/estoque", "/")).toBeNull();
    expect(contactEventFor("https://example.com", "/")).toBeNull();
    expect(contactEventFor(null, "/")).toBeNull();
    expect(
      contactEventFor("https://wa.me/5511999999999", "/vender"),
    ).toBeNull();
    expect(contactEventFor("tel:+5511999999999", "/vender")).toBeNull();
  });
});

describe("ensureSession (ordem de montagem)", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  function stubPage(search: string) {
    const mem = (init: Record<string, string> = {}) => {
      const d = new Map(Object.entries(init));
      return {
        getItem: (k: string) => d.get(k) ?? null,
        setItem: (k: string, v: string) => void d.set(k, v),
        removeItem: (k: string) => void d.delete(k),
      };
    };
    const sendBeacon = vi.fn(() => true);
    const replaceState = vi.fn();
    vi.stubGlobal("sessionStorage", mem());
    vi.stubGlobal("localStorage", mem());
    vi.stubGlobal("navigator", { sendBeacon });
    vi.stubGlobal("document", { referrer: "" });
    vi.stubGlobal("history", { state: null, replaceState });
    vi.stubGlobal("location", {
      search,
      host: HOST,
      pathname: "/veiculo/abc",
      hash: "#x",
    });
    return { sendBeacon, replaceState };
  }

  it("?equipe=1: o primeiro VEHICLE_VIEW não envia nada", async () => {
    const { sendBeacon, replaceState } = stubPage("?equipe=1&a=1");
    const mod = await import("./tracking");
    mod.sendEvent("VEHICLE_VIEW", { vehiclePublicId: "abc" });
    expect(sendBeacon).not.toHaveBeenCalled();
    expect(replaceState).toHaveBeenCalledWith(null, "", "/veiculo/abc?a=1#x");
  });

  it("?origem=instagram: o primeiro evento já leva INSTAGRAM", async () => {
    const { sendBeacon } = stubPage("?origem=instagram");
    const mod = await import("./tracking");
    mod.sendEvent("VEHICLE_VIEW", { vehiclePublicId: "abc" });
    const [, blob] = sendBeacon.mock.calls[0] as unknown as [string, Blob];
    expect(JSON.parse(await blob.text())).toMatchObject({
      type: "VEHICLE_VIEW",
      source: "INSTAGRAM",
    });
  });

  it("chamar duas vezes não sobrescreve a origem", async () => {
    stubPage("?origem=instagram");
    const mod = await import("./tracking");
    mod.ensureSession();
    vi.stubGlobal("location", {
      search: "?origem=google",
      host: HOST,
      pathname: "/",
      hash: "",
    });
    mod.ensureSession();
    expect(sessionStorage.getItem(mod.ORIGIN_STORAGE_KEY)).toBe("INSTAGRAM");
  });
});

describe("sendEvent com sendBeacon que lança", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("cai no fetch keepalive", () => {
    const { sendBeacon, fetchMock } = stubBrowser({});
    sendBeacon.mockImplementation(() => {
      throw new TypeError("Illegal invocation");
    });
    expect(() => sendEvent("VISIT")).not.toThrow();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(init.keepalive).toBe(true);
  });
});

describe("saoPauloDay", () => {
  it("usa o dia de São Paulo, não o UTC", () => {
    // 02:30 UTC de 10/12 = 23:30 de 09/12 em São Paulo
    expect(saoPauloDay(new Date("2026-12-10T02:30:00Z"))).toBe("2026-12-09");
    expect(saoPauloDay(new Date("2026-12-10T03:00:00Z"))).toBe("2026-12-10");
  });
});

describe("claimDailyVisit", () => {
  it("envia a primeira do dia, pula as seguintes e volta no dia seguinte", () => {
    const session = fakeStorage();
    expect(claimDailyVisit(session, "2026-12-09")).toBe(true);
    expect(session.getItem(VISIT_STORAGE_KEY)).toBe("2026-12-09");
    expect(claimDailyVisit(session, "2026-12-09")).toBe(false);
    expect(claimDailyVisit(session, "2026-12-10")).toBe(true);
    expect(claimDailyVisit(session, "2026-12-10")).toBe(false);
  });

  it("storage bloqueado: envia (a API deduplica)", () => {
    const blocked = {
      getItem: () => {
        throw new Error("bloqueado");
      },
      setItem: () => {
        throw new Error("bloqueado");
      },
    };
    expect(claimDailyVisit(blocked, "2026-12-09")).toBe(true);
  });
});

describe("sendDailyVisit", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("uma VISIT por sessão e dia de São Paulo", () => {
    const sendBeacon = vi.fn(() => true);
    vi.stubGlobal("sessionStorage", fakeStorage());
    vi.stubGlobal("localStorage", fakeStorage());
    vi.stubGlobal("navigator", { sendBeacon });
    vi.stubGlobal("fetch", vi.fn());

    sendDailyVisit(new Date("2026-12-09T15:00:00Z"));
    sendDailyVisit(new Date("2026-12-10T02:59:00Z")); // ainda 09/12 em SP
    expect(sendBeacon).toHaveBeenCalledTimes(1);

    sendDailyVisit(new Date("2026-12-10T03:01:00Z")); // 10/12 em SP
    expect(sendBeacon).toHaveBeenCalledTimes(2);
  });
});
