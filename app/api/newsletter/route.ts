import { NextResponse, type NextRequest } from "next/server";
import { newsletterEnabled, subscribeToBrevo } from "@/lib/newsletter";
import { absoluteUrl } from "@/lib/site";
import { UF_NAMES } from "@/lib/ufs";

// Limite simples por IP (memória da instância): 5 tentativas a cada 10 minutos.
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

export async function POST(request: NextRequest) {
  if (!newsletterEnabled()) return NextResponse.json({ ok: false, reason: "closed" }, { status: 503 });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "?";
  if (limited(ip)) return NextResponse.json({ ok: false, reason: "rate" }, { status: 429 });

  const data = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const email = String(data?.email ?? "").trim().toLowerCase();
  const uf = String(data?.uf ?? "").toUpperCase();
  // Campo invisível: robôs preenchem, pessoas não.
  if (data?.website) return NextResponse.json({ ok: true });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200 || !UF_NAMES[uf] || data?.consent !== true) {
    return NextResponse.json({ ok: false, reason: "invalid" }, { status: 400 });
  }

  try {
    const ok = await subscribeToBrevo({ email, uf, redirectUrl: absoluteUrl("/participe?confirmado=1") });
    return NextResponse.json({ ok }, { status: ok ? 200 : 502 });
  } catch {
    return NextResponse.json({ ok: false, reason: "upstream" }, { status: 502 });
  }
}
