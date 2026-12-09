import { NextResponse, type NextRequest } from "next/server";

import { resolveSlug } from "@/lib/tenant";
import { TRACK_EVENT_TYPES, TRACK_SOURCES } from "@/lib/tracking";

const API_BASE_URL = process.env.API_BASE_URL || "http://localhost:8080/api/v1";
const TIMEOUT_MS = 3000;

const noContent = () => new NextResponse(null, { status: 204 });

/**
 * Proxy same-origin para POST /showroom/{slug}/events. Repassa IP e user agent
 * do visitante (a API só os usa para a assinatura anônima do dia, sem gravar).
 * Nunca expõe erro da API ao browser: falha, timeout ou rejeição viram 204.
 */
export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ message: "JSON inválido" }, { status: 400 });
  }
  if (!body || typeof body !== "object") {
    return NextResponse.json({ message: "JSON inválido" }, { status: 400 });
  }

  const type = typeof body.type === "string" ? body.type : "";
  if (!(TRACK_EVENT_TYPES as readonly string[]).includes(type)) {
    return NextResponse.json({ message: "Tipo inválido" }, { status: 400 });
  }
  const source = typeof body.source === "string" ? body.source : undefined;
  if (source !== undefined && !(TRACK_SOURCES as readonly string[]).includes(source)) {
    return NextResponse.json({ message: "Origem inválida" }, { status: 400 });
  }
  const vehiclePublicId =
    typeof body.vehiclePublicId === "string" && body.vehiclePublicId
      ? body.vehiclePublicId
      : undefined;

  const slug =
    request.headers.get("x-branch-slug") ?? resolveSlug(request.headers.get("host"));
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    "";
  const agent = request.headers.get("user-agent") ?? "";

  const headers: Record<string, string> = { "content-type": "application/json" };
  if (ip) headers["X-Visitor-Ip"] = ip;
  if (agent) headers["X-Visitor-Agent"] = agent;

  try {
    await fetch(`${API_BASE_URL}/showroom/${encodeURIComponent(slug)}/events`, {
      method: "POST",
      headers,
      body: JSON.stringify({ type, vehiclePublicId, source }),
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    // medição nunca quebra a página
  }
  return noContent();
}
