import { cookies, headers } from "next/headers";
import { UF_NAMES } from "./ufs";

export const UF_COOKIE = "dm_uf";

/**
 * Estado do visitante: a escolha salva no navegador (cookie) ou, na falta dela,
 * o estado estimado pelo IP (cabeçalhos de geolocalização da Vercel).
 * A estimativa não é guardada. Retorna a sigla (ex.: "SC") ou null.
 */
export async function getVisitorUf(): Promise<string | null> {
  const saved = (await cookies()).get(UF_COOKIE)?.value?.toUpperCase();
  if (saved && UF_NAMES[saved]) return saved;
  const h = await headers();
  if ((h.get("x-vercel-ip-country") ?? "").toUpperCase() !== "BR") return null;
  const region = decodeURIComponent(h.get("x-vercel-ip-country-region") ?? "").toUpperCase();
  return UF_NAMES[region] ? region : null;
}
