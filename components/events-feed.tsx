import Link from "next/link";
import { connection } from "next/server";
import { copy } from "@/lib/copy";
import { FEATURES } from "@/lib/features";
import { getCities, getEvents, getGenres } from "@/lib/data";
import { agendaListHref, hasExploreFilters, parseExploreParams } from "@/lib/filters";
import { PixelField, Rule } from "./brand-graphics";
import { EventList } from "./event-list";
import { ExploreFilters } from "./explore-filters";
import { FilterTransition } from "./filter-transition";

/** Agenda: a mesma barra de filtros do mapa (data, cidade, gênero) + grade de eventos em ordem de data. */
export async function EventsFeed({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const state = parseExploreParams(await searchParams);
  // Filtros de data dependem do relógio.
  await connection();
  const now = new Date();
  const [events, cities, genres] = await Promise.all([getEvents(state, now), getCities(), getGenres()]);

  return (
    <div className="flex flex-col gap-10">
      <div>
        <div className="flex flex-col gap-2 pb-3 md:flex-row md:items-center md:justify-between md:gap-4">
          <ExploreFilters base="/" state={state} cities={cities} genres={FEATURES.GENRES ? genres : []} />
          <p className="shrink-0 whitespace-nowrap text-[11px] uppercase tracking-wider text-black/60" aria-live="polite">
            {copy.explore.results(events.length)}
          </p>
        </div>
        <Rule />
      </div>

      {events.length === 0 ? (
        <div className="flex flex-col gap-3">
          <PixelField cols={24} rows={3} density={0.3} seed={5} className="h-6 w-48" />
          <p className="text-sm">
            {copy.explore.empty} <span className="text-muted">{copy.explore.emptyHint}</span>{" "}
            {hasExploreFilters(state) && (
              <Link href={agendaListHref({})} scroll={false} className="underline underline-offset-4">
                {copy.explore.clearFilters}
              </Link>
            )}
          </p>
        </div>
      ) : (
        // Mesmo formato do antigo modo lista: grade de cards, sem títulos por dia.
        <FilterTransition k={`${state.data ?? ""}|${state.cidade ?? ""}|${state.genero ?? ""}`}>
          <EventList events={events} morph />
        </FilterTransition>
      )}
    </div>
  );
}
