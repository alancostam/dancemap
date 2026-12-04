"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { copy } from "@/lib/copy";
import { exploreHref } from "@/lib/filters";
import type { DanceEvent } from "@/lib/types";
import { UF_NAMES, stateFocus } from "@/lib/ufs";
import { EventList } from "./event-list";
import { SectionHeading } from "./section-heading";

const COOKIE = "dm_uf";

/** Distância em km entre dois pontos (fórmula de haversine). */
function km(aLat: number, aLng: number, bLat: number, bLng: number) {
  const r = (d: number) => (d * Math.PI) / 180;
  const dLat = r(bLat - aLat);
  const dLng = r(bLng - aLng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(aLat)) * Math.cos(r(bLat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/**
 * "Perto de você": eventos do estado do visitante (estimado pelo IP ou escolhido).
 * Recebe os eventos já ordenados por relevância: mostra os 3 primeiros do estado, em ordem de data.
 * "Perto de mim" usa o GPS, só no navegador, para ordenar por distância.
 */
export function NearbyEvents({ events, uf }: { events: DanceEvent[]; uf: string | null }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [picking, setPicking] = useState(false);
  const [geo, setGeo] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [denied, setDenied] = useState(false);

  const states = [...new Set(events.map((e) => e.city.uf))].sort((a, b) => UF_NAMES[a].localeCompare(UF_NAMES[b], "pt-BR"));
  const list = geo
    ? [...events]
        .map((e) => ({ e, d: km(geo.lat, geo.lng, e.venue.lat, e.venue.lng) }))
        .sort((a, b) => a.d - b.d)
        .slice(0, 3)
    : events
        .filter((e) => e.city.uf === uf)
        .slice(0, 3)
        .sort((a, b) => a.starts_at.localeCompare(b.starts_at))
        .map((e) => ({ e, d: null as number | null }));

  const chooseState = (value: string) => {
    document.cookie = `${COOKIE}=${value}; path=/; max-age=31536000; samesite=lax`;
    setPicking(false);
    setGeo(null);
    startTransition(() => router.refresh());
  };

  const nearMe = () => {
    if (!("geolocation" in navigator)) return setDenied(true);
    setLocating(true);
    setDenied(false);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeo({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocating(false);
      },
      () => {
        setDenied(true);
        setLocating(false);
      },
      { maximumAge: 10 * 60_000, timeout: 10_000 },
    );
  };

  const title = geo ? copy.nearby.nearMe : uf ? copy.nearby.title(UF_NAMES[uf]) : copy.nearby.titleUnknown;

  // Sem estado conhecido: uma linha só, em vez de um título com a seção vazia.
  if (!uf && !geo) {
    return (
      <section aria-label={copy.nearby.titleUnknown} className={`flex flex-col gap-2 border-y border-dotted border-black py-3 text-sm sm:flex-row sm:items-center sm:gap-4 ${pending ? "opacity-70" : ""}`}>
        <p className="text-base">{copy.nearby.prompt}</p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <label className="relative">
            <span className="sr-only">{copy.nearby.chooseState}</span>
            <select
              defaultValue=""
              onChange={(e) => e.target.value && chooseState(e.target.value)}
              className="appearance-none border-b border-black bg-transparent py-0.5 pr-5 text-sm focus:outline-none"
            >
              <option value="" disabled>
                {copy.nearby.chooseState}
              </option>
              {states.map((s) => (
                <option key={s} value={s}>
                  {UF_NAMES[s]}
                </option>
              ))}
            </select>
            <span aria-hidden="true" className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-xs">↓</span>
          </label>
          <button type="button" onClick={nearMe} className="underline underline-offset-4 hover:no-underline">
            {locating ? copy.nearby.locating : copy.nearby.useLocation}
          </button>
          {denied && <span className="text-black/60">{copy.nearby.denied}</span>}
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="perto" className={`flex flex-col gap-4 ${pending ? "opacity-70" : ""}`}>
      <SectionHeading id="perto">{title}</SectionHeading>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        {picking || !uf ? (
          <label className="flex items-center gap-2">
            <span className="sr-only">{copy.nearby.chooseState}</span>
            <select
              defaultValue={uf ?? ""}
              onChange={(e) => e.target.value && chooseState(e.target.value)}
              className="appearance-none border border-transparent bg-black/[0.06] py-1.5 pl-3 pr-8 text-sm hover:border-black focus:border-black focus:outline-none"
            >
              <option value="" disabled>
                {copy.nearby.chooseState}
              </option>
              {states.map((s) => (
                <option key={s} value={s}>
                  {UF_NAMES[s]}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <button type="button" onClick={() => setPicking(true)} className="bg-black/[0.06] px-3 py-1.5 hover:bg-black hover:text-white">
            {copy.nearby.change}
          </button>
        )}
        <button type="button" onClick={nearMe} className="bg-black/[0.06] px-3 py-1.5 hover:bg-black hover:text-white">
          {locating ? copy.nearby.locating : copy.nearby.nearMe}
        </button>
        {uf && !geo && (
          <Link href={exploreHref({ foco: stateFocus(uf) })} className="px-1 underline underline-offset-4">
            {copy.nearby.seeMap}
          </Link>
        )}
        {denied && <span className="text-black/60">{copy.nearby.denied}</span>}
      </div>
      {list.length > 0 ? (
        <div className="flex flex-col gap-2">
          {geo && (
            <p className="text-[11px] uppercase tracking-wider text-black/60">
              {list.map(({ e, d }) => `${e.city.name}: ${copy.nearby.distance(d ?? 0)}`).join(" · ")}
            </p>
          )}
          <EventList events={list.map(({ e }) => e)} headingLevel="h3" />
        </div>
      ) : (
        uf && <p className="text-lg">{copy.nearby.empty(UF_NAMES[uf])}</p>
      )}
    </section>
  );
}
