import Link from "next/link";
import { connection } from "next/server";
import { copy } from "@/lib/copy";
import { getCities, getEvents, getGenres } from "@/lib/data";
import { exploreHref, parseExploreParams } from "@/lib/filters";
import { PixelField, PixelLoader, Rule } from "./brand-graphics";
import { EventList } from "./event-list";
import { MapExplorer } from "./map-explorer";
import { ExploreFilters } from "./explore-filters";
import { ViewToggle } from "./view-toggle";

// Mapa ocupa o resto da tela: no celular, abaixo da barra superior e dos filtros;
// no desktop (barra lateral), abaixo só da faixa de filtros.
const MAP_HEIGHT =
  "h-[calc(100dvh-12.5rem)] min-h-[420px] md:h-[calc(100dvh-7.5rem)] lg:h-[calc(100dvh-4rem)]";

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

      {state.view === "mapa" ? (
        <div>
          <MapExplorer
            mapHeight={MAP_HEIGHT}
            // Recomeça quando filtros ou parâmetros vindos do servidor mudam.
            key={`${state.cidade ?? ""}|${state.evento ?? ""}|${state.data ?? ""}|${state.genero ?? ""}`}
            events={events}
            initialFocus={state.cidade ?? state.foco}
            initialEvento={state.evento}
            clearCityHref={state.cidade ? exploreHref({ ...state, cidade: undefined, evento: undefined, foco: undefined }) : undefined}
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

