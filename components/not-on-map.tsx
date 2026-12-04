"use client";

import { usePathname } from "next/navigation";

/** Esconde o conteúdo na página do Mapa (lá os estados e as contagens já aparecem). */
export function NotOnMap({ children }: { children: React.ReactNode }) {
  return usePathname().startsWith("/mapa") ? null : <>{children}</>;
}
