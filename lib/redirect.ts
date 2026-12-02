import { NextResponse, type NextRequest } from "next/server";

/** Aceita apenas links http(s) absolutos como destino de saída. */
export function safeExternalUrl(url: string | null | undefined): URL | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    return u.protocol === "https:" || u.protocol === "http:" ? u : null;
  } catch {
    return null;
  }
}

export function clickMeta(request: NextRequest) {
  return {
    referer: request.headers.get("referer"),
    userAgent: request.headers.get("user-agent"),
  };
}

/** Redirecionamento temporário, nunca armazenado em cache, sem repassar a origem. */
export function externalRedirect(url: URL) {
  const res = NextResponse.redirect(url, 302);
  res.headers.set("Cache-Control", "no-store");
  res.headers.set("Referrer-Policy", "no-referrer");
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}
