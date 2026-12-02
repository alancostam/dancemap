import Link from "next/link";
import { connection } from "next/server";
import { copy } from "@/lib/copy";
import { getCities, getEvents, getGenres } from "@/lib/data";
import { exploreHref, parseExploreParams, type ExploreState } from "@/lib/filters";
import type { DanceEvent } from "@/lib/types";
import { PixelField, PixelLoader, Rule } from "./brand-graphics";
import { EventList } from "./event-list";
import { EventMap } from "./event-map";
import { PixelBrazil, type CityPoint } from "./pixel-brazil";
import { ExploreFilters } from "./explore-filters";
import { ViewToggle } from "./view-toggle";

// Mapa ocupa o resto da tela: no celular, abaixo da barra superior e dos filtros;
// no desktop (barra lateral), abaixo só da faixa de filtros.
const MAP_HEIGHT =
  "h-[calc(100dvh-11.5rem)] min-h-[420px] md:h-[calc(100dvh-7.5rem)] lg:h-[calc(100dvh-4rem)]";

export async function Explorer({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const state = parseExploreParams(await searchParams);
  // Os filtros de data dependem do relógio: renderizar sempre na requisição.
  await connection();
  const [events, cities, genres] = await Promise.all([
    getEvents(state),
    getCities(),
    getGenres(),
  ]);
  const hasFilters = Boolean(state.data || state.cidade || state.genero);

  return (
    <>
      <div className="mx-4 md:mx-6">
        <div className="flex flex-col gap-2 py-3 md:flex-row md:items-center md:justify-between md:gap-4">
          <ExploreFilters state={state} cities={cities} genres={genres} />
          <div className="flex shrink-0 items-center justify-between gap-3 md:justify-end">
            <p className="whitespace-nowrap text-[11px] uppercase tracking-wider text-black/60" aria-live="polite">
              {copy.explore.results(events.length)}
            </p>
            <ViewToggle state={state} />
          </div>
        </div>
        <Rule />
      </div>

      {events.length === 0 && (
        <div className="flex flex-col gap-3 px-4 py-6 md:px-6">
          <PixelField cols={24} rows={3} density={0.3} seed={5} className="h-6 w-48" />
          <p className="text-sm">
            {copy.explore.empty}{" "}
            <span className="text-muted">{copy.explore.emptyHint}</span>{" "}
            {hasFilters && (
              <Link
                href={exploreHref({ view: state.view })}
                scroll={false}
                className="underline underline-offset-4"
              >
                {copy.explore.clearFilters}
              </Link>
            )}
          </p>
        </div>
      )}

      {state.view === "mapa" && !state.cidade && !state.evento ? (
        // Visão geral: Brasil em pixel; tocar numa cidade abre o mapa real dela.
        <div className={MAP_HEIGHT}>
          <PixelBrazil points={cityPoints(events, state)} />
        </div>
      ) : state.view === "mapa" ? (
        <div className={`relative ${MAP_HEIGHT}`}>
          <Link
            href={exploreHref({ ...state, cidade: undefined, evento: undefined })}
            scroll={false}
            className="absolute left-3 top-3 z-20 bg-black px-3 py-1.5 text-sm text-white hover:bg-green md:left-auto md:right-14"
          >
            ← {copy.map.backToBrazil}
          </Link>
          <EventMap
            // Remonta o mapa quando a seleção vinda da URL muda (ex.: "Ver no mapa").
            key={state.evento ?? state.cidade ?? "explorar"}
            events={events}
            initialSlug={state.evento}
          />
        </div>
      ) : (
        events.length > 0 && (
          <div className="px-4 py-6 md:px-6">
            <EventList
              events={events}
              mapHref={(e) => exploreHref({ ...state, view: "mapa", evento: e.slug })}
            />
          </div>
        )
      )}
    </>
  );
}

export function ExplorerFallback() {
  return (
    <>
      <div className="h-[6.5rem] md:h-[3.75rem]" />
      <PixelLoader label={copy.explore.loading} className={MAP_HEIGHT} />
    </>
  );
}

/** Agrupa os eventos por cidade para a visão geral em pixel. */
function cityPoints(events: DanceEvent[], state: ExploreState): CityPoint[] {
  const map = new Map<string, CityPoint & { sumLat: number; sumLng: number }>();
  for (const e of events) {
    const cur = map.get(e.city.slug);
    if (cur) {
      cur.count += 1;
      cur.sumLat += e.venue.lat;
      cur.sumLng += e.venue.lng;
    } else {
      map.set(e.city.slug, {
        slug: e.city.slug,
        name: e.city.name,
        uf: e.city.uf,
        count: 1,
        lat: 0,
        lng: 0,
        sumLat: e.venue.lat,
        sumLng: e.venue.lng,
        href: exploreHref({ ...state, cidade: e.city.slug, view: "mapa" }),
      });
    }
  }
  return [...map.values()].map(({ sumLat, sumLng, ...p }) => ({ ...p, lat: sumLat / p.count, lng: sumLng / p.count }));
}
