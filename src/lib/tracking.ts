/**
 * Medição de desempenho da vitrine: regras puras + envio de eventos.
 * Sem cookie, sem IP no cliente. Tudo aqui é seguro em SSR e nunca lança.
 */

export type TrackEventType =
  | "VISIT"
  | "VEHICLE_VIEW"
  | "CONTACT_WHATSAPP"
  | "CONTACT_PHONE"
  | "CONTACT_FORM";

export type TrackSource =
  "INSTAGRAM" | "FACEBOOK" | "WHATSAPP" | "GOOGLE" | "OTHER_SITE" | "DIRECT";

export const TRACK_EVENT_TYPES: readonly TrackEventType[] = [
  "VISIT",
  "VEHICLE_VIEW",
  "CONTACT_WHATSAPP",
  "CONTACT_PHONE",
  "CONTACT_FORM",
];

export const TRACK_SOURCES: readonly TrackSource[] = [
  "INSTAGRAM",
  "FACEBOOK",
  "WHATSAPP",
  "GOOGLE",
  "OTHER_SITE",
  "DIRECT",
];

export const ORIGIN_STORAGE_KEY = "revintz:origem";
export const STAFF_STORAGE_KEY = "revintz:equipe";
/** Dia (São Paulo, YYYY-MM-DD) da última VISIT enviada nesta sessão do navegador. */
export const VISIT_STORAGE_KEY = "revintz:visita";

const SP_DAY = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Sao_Paulo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Dia de São Paulo (YYYY-MM-DD) do instante dado: o mesmo "dia" que a API usa. */
export function saoPauloDay(now: Date): string {
  return SP_DAY.format(now);
}

/**
 * VISIT no máximo uma vez por sessão do navegador e por dia de São Paulo: a
 * API já conta a visita uma vez por dia, então repetir só gera carga (e pode
 * gastar o limite por IP que a Vercel compartilha). Marca o dia e devolve
 * true quando deve enviar; storage bloqueado = envia (a API deduplica).
 */
export function claimDailyVisit(
  session: Pick<StorageLike, "getItem" | "setItem">,
  today: string,
): boolean {
  try {
    if (session.getItem(VISIT_STORAGE_KEY) === today) return false;
    session.setItem(VISIT_STORAGE_KEY, today);
  } catch {
    // storage bloqueado: envia mesmo assim
  }
  return true;
}

/** Envia VISIT se ainda não foi enviada hoje nesta sessão. Nunca lança. */
export function sendDailyVisit(now: Date = new Date()): void {
  try {
    const session = (globalThis as { sessionStorage?: Storage }).sessionStorage;
    if (session && !claimDailyVisit(session, saoPauloDay(now))) return;
  } catch {
    // storage inacessível: envia (a API deduplica por dia)
  }
  sendEvent("VISIT");
}

const PARAM_SOURCES: Record<string, TrackSource> = {
  instagram: "INSTAGRAM",
  facebook: "FACEBOOK",
  whatsapp: "WHATSAPP",
  google: "GOOGLE",
};

function hostnameOf(url: string): string | null {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return null;
  }
}

function hostMatches(host: string, domain: string): boolean {
  return host === domain || host.endsWith(`.${domain}`);
}

/** Origem da visita: `?origem=` válido ganha; senão o referrer; senão DIRECT. */
export function classifySource(
  search: string,
  referrer: string,
  ownHost: string,
): TrackSource {
  const param = new URLSearchParams(search).get("origem")?.trim().toLowerCase();
  if (param && PARAM_SOURCES[param]) return PARAM_SOURCES[param];

  if (!referrer) return "DIRECT";
  const host = hostnameOf(referrer);
  if (!host) return "DIRECT";

  const own = ownHost.split(":")[0]?.toLowerCase() ?? "";
  if (own && host === own) return "DIRECT";

  if (hostMatches(host, "instagram.com")) return "INSTAGRAM";
  if (hostMatches(host, "facebook.com") || hostMatches(host, "fb.com"))
    return "FACEBOOK";
  if (hostMatches(host, "whatsapp.com") || hostMatches(host, "wa.me"))
    return "WHATSAPP";
  if (/(^|\.)google\.[a-z.]+$/.test(host)) return "GOOGLE";
  return "OTHER_SITE";
}

/** Contatos feitos em /vender (cliente vendendo o carro dele) não contam. */
export function isContactCountedOn(pathname: string): boolean {
  return !(pathname === "/vender" || pathname.startsWith("/vender/"));
}

/** `?equipe=1` marca o aparelho como equipe; `?equipe=0` desmarca. */
export function staffFlagFromSearch(search: string): "on" | "off" | null {
  const value = new URLSearchParams(search).get("equipe");
  if (value === "1") return "on";
  if (value === "0") return "off";
  return null;
}

function readStorage(
  kind: "sessionStorage" | "localStorage",
  key: string,
): string | null {
  try {
    const storage = (globalThis as Record<string, unknown>)[kind] as
      Storage | undefined;
    return storage?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

let sessionReady = false;

/**
 * Roda `initSession` com o ambiente real no máximo uma vez por carga de página
 * e limpa `?origem`/`?equipe` da URL. Independe da ordem de montagem dos
 * componentes (efeitos de filhos rodam antes dos do layout). SSR-safe, não lança.
 */
export function ensureSession(): void {
  if (sessionReady) return;
  try {
    const g = globalThis as {
      location?: Location;
      document?: Document;
      history?: History;
      sessionStorage?: Storage;
      localStorage?: Storage;
    };
    if (!g.location || !g.sessionStorage || !g.localStorage) return;
    sessionReady = true;
    const cleaned = initSession(
      g.location.search,
      g.document?.referrer ?? "",
      g.location.host,
      {
        session: g.sessionStorage,
        local: g.localStorage,
      },
    );
    if (cleaned !== g.location.search) {
      g.history?.replaceState(
        g.history.state,
        "",
        `${g.location.pathname}${cleaned}${g.location.hash}`,
      );
    }
  } catch {
    // medição nunca quebra a página
  }
}

/** Envia o evento sem bloquear a página. Pula equipe; nunca lança. */
export function sendEvent(
  type: TrackEventType,
  opts?: { vehiclePublicId?: string },
): void {
  try {
    ensureSession();
    if (readStorage("localStorage", STAFF_STORAGE_KEY) === "1") return;

    const stored = readStorage("sessionStorage", ORIGIN_STORAGE_KEY);
    const source = TRACK_SOURCES.find((s) => s === stored);
    const payload = JSON.stringify({
      type,
      ...(opts?.vehiclePublicId
        ? { vehiclePublicId: opts.vehiclePublicId }
        : {}),
      ...(source ? { source } : {}),
    });

    const nav = (globalThis as { navigator?: Navigator }).navigator;
    try {
      if (
        typeof nav?.sendBeacon === "function" &&
        nav.sendBeacon(
          "/api/events",
          new Blob([payload], { type: "application/json" }),
        )
      ) {
        return;
      }
    } catch {
      // sendBeacon que lança (navegador antigo, CSP): cai no fetch abaixo
    }

    if (typeof fetch === "function") {
      void fetch("/api/events", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    }
  } catch {
    // medição nunca quebra a página
  }
}

interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/**
 * Início de sessão: grava a origem uma única vez (sessionStorage), trata
 * `?equipe=1|0` (localStorage) e devolve a busca sem `origem`/`equipe`
 * (com "?" quando sobra algo, "" quando não) para limpar a URL.
 */
export function initSession(
  search: string,
  referrer: string,
  ownHost: string,
  storages: { session: StorageLike; local: StorageLike },
): string {
  try {
    if (!storages.session.getItem(ORIGIN_STORAGE_KEY)) {
      storages.session.setItem(
        ORIGIN_STORAGE_KEY,
        classifySource(search, referrer, ownHost),
      );
    }
    const staff = staffFlagFromSearch(search);
    if (staff === "on") storages.local.setItem(STAFF_STORAGE_KEY, "1");
    else if (staff === "off") storages.local.removeItem(STAFF_STORAGE_KEY);
  } catch {
    // storage bloqueado: segue sem medir origem
  }
  const params = new URLSearchParams(search);
  params.delete("origem");
  params.delete("equipe");
  const rest = params.toString();
  return rest ? `?${rest}` : "";
}

/** Tipo de contato de um link clicado (null = não é contato ou não conta). */
export function contactEventFor(
  href: string | null,
  pathname: string,
): TrackEventType | null {
  if (!href || !isContactCountedOn(pathname)) return null;
  if (href.startsWith("https://wa.me") || href.startsWith("http://wa.me")) {
    return "CONTACT_WHATSAPP";
  }
  if (href.startsWith("tel:")) return "CONTACT_PHONE";
  return null;
}
