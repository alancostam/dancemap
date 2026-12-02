import Link from "next/link";
import { connection } from "next/server";
import { copy } from "@/lib/copy";
import { getCities, getEvents, getGenres } from "@/lib/data";
import { exploreHref, parseExploreParams } from "@/lib/filters";
import { EventList } from "./event-list";
import { EventMap } from "./event-map";
import { ExploreFilters } from "./explore-filters";
import { ViewToggle } from "./view-toggle";

const MAP_HEIGHT =
  "h-[calc(100dvh-12.5rem)] min-h-[420px] md:h-[calc(100dvh-8.5rem)]";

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
      <div className="border-b border-line">
        <div className="mx-auto flex max-w-screen-2xl flex-col gap-2 px-4 py-3 md:flex-row md:items-center md:justify-between md:gap-4 md:px-6">
          <ExploreFilters state={state} cities={cities} genres={genres} />
          <div className="flex items-center justify-between gap-3 md:justify-end">
            <p className="font-mono text-xs text-muted" aria-live="polite">
              {copy.explore.results(events.length)}
            </p>
            <ViewToggle state={state} />
          </div>
        </div>
      </div>

      {events.length === 0 && (
        <div className="mx-auto w-full max-w-screen-2xl px-4 py-3 md:px-6">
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

      {state.view === "mapa" ? (
        <div className={MAP_HEIGHT}>
          <EventMap
            // Remonta o mapa quando a seleção vinda da URL muda (ex.: "Ver no mapa").
            key={state.evento ?? "explorar"}
            events={events}
            initialSlug={state.evento}
          />
        </div>
      ) : (
        events.length > 0 && (
          <div className="mx-auto w-full max-w-screen-2xl px-4 py-4 md:px-6 md:py-6">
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
      <div className="h-[6.5rem] border-b border-line md:h-[3.75rem]" />
      <div
        className={`${MAP_HEIGHT} flex items-center justify-center bg-surface text-sm text-muted`}
      >
        {copy.explore.loading}
      </div>
    </>
  );
}
