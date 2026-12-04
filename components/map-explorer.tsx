"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { copy } from "@/lib/copy";
import { stateFocus, ufFromFocus } from "@/lib/ufs";
import type { DanceEvent } from "@/lib/types";
import { EventMap } from "./event-map";
import { PixelBrazil, type CityPoint } from "./pixel-brazil";

/** Atualiza a URL sem refazer a renderização no servidor (link compartilhável). */
function setParams(patch: Record<string, string | undefined>) {
  const url = new URL(window.location.href);
  for (const [k, v] of Object.entries(patch)) {
    if (v) url.searchParams.set(k, v);
    else url.searchParams.delete(k);
  }
  window.history.replaceState(null, "", url);
}

function cityPoints(events: DanceEvent[]): CityPoint[] {
  const map = new Map<string, CityPoint & { sumLat: number; sumLng: number }>();
  for (const e of events) {
    const cur = map.get(e.city.slug);
    if (cur) {
      cur.count += 1;
      cur.sumLat += e.venue.lat;
      cur.sumLng += e.venue.lng;
    } else {
      map.set(e.city.slug, { slug: e.city.slug, name: e.city.name, uf: e.city.uf, count: 1, lat: 0, lng: 0, sumLat: e.venue.lat, sumLng: e.venue.lng });
    }
  }
  return [...map.values()].map(({ sumLat, sumLng, ...p }) => ({ ...p, lat: sumLat / p.count, lng: sumLng / p.count }));
}

/**
 * Alterna entre a visão geral (Brasil em pixel) e o mapa real no próprio
 * navegador, sem nova ida ao servidor: a troca é instantânea.
 */
export function MapExplorer({
  events,
  initialFocus,
  initialEvento,
  clearCityHref,
  mapHeight,
  userUf,
}: {
  /** Estado do visitante (IP ou escolha), para o atalho "Perto de você". */
  userUf?: string | null;
  /** Classes de altura do mapa real (o Brasil em pixel só usa altura fixa a partir do tablet). */
  mapHeight: string;
  events: DanceEvent[];
  /** Cidade aberta no mapa real (do filtro de cidade ou de ?foco=). */
  initialFocus?: string;
  initialEvento?: string;
  /** Quando a cidade veio do filtro, "← Brasil" precisa limpar o filtro no servidor. */
  clearCityHref?: string;
}) {
  const router = useRouter();
  const [focus, setFocus] = useState<string | null>(initialFocus ?? (initialEvento ? "" : null));
  const points = useMemo(() => cityPoints(events), [events]);

  if (focus === null) {
    return (
      <div className={mapHeight.split(" ").filter((c) => c.startsWith("md:") || c.startsWith("lg:")).join(" ")}>
      <PixelBrazil
        points={points}
        onSelect={(slug) => {
          setFocus(slug);
          setParams({ foco: slug, evento: undefined });
        }}
        onSelectState={(uf) => {
          const f = stateFocus(uf);
          setFocus(f);
          setParams({ foco: f, evento: undefined });
        }}
        userUf={userUf && points.some((p) => p.uf === userUf) ? userUf : null}
      />
      </div>
    );
  }

  const back = () => {
    if (clearCityHref) {
      router.push(clearCityHref, { scroll: false });
      return;
    }
    setFocus(null);
    setParams({ foco: undefined, evento: undefined });
  };

  return (
    <div className={`dm-map-in relative ${mapHeight}`}>
      <button
        type="button"
        onClick={back}
        className="absolute left-3 top-3 z-20 bg-black px-3 py-2 text-sm text-white hover:bg-green md:left-auto md:right-14"
      >
        ← {copy.map.backToBrazil}
      </button>
      <EventMap
        key={focus || initialEvento}
        events={events}
        initialSlug={focus ? undefined : initialEvento}
        focusCity={focus && !ufFromFocus(focus) ? focus : undefined}
        focusUf={ufFromFocus(focus) ?? undefined}
      />
    </div>
  );
}
