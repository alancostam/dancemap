import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { AgendaFilters } from "@/components/agenda-filters";
import { EventList } from "@/components/event-list";
import { copy } from "@/lib/copy";
import {
  getCities,
  getEvents,
  getGenres,
  getSearchSuggestions,
  getUfs,
} from "@/lib/data";
import { dayKey, formatLongDate } from "@/lib/dates";
import { hasAgendaFilters, parseAgendaParams } from "@/lib/filters";
import type { DanceEvent } from "@/lib/types";

export const metadata: Metadata = {
  title: copy.agenda.title,
  description: copy.agenda.description,
  alternates: { canonical: "/agenda" },
};

export default function AgendaPage(props: PageProps<"/agenda">) {
  return (
    <main className="mx-auto w-full max-w-screen-2xl px-4 pb-12 pt-6 md:px-6">
      <header className="mb-4 flex flex-col gap-1">
        <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
          {copy.agenda.heading}
        </h1>
        <p className="text-muted">{copy.agenda.intro}</p>
      </header>
      <Suspense fallback={<p className="text-sm text-muted">{copy.explore.loading}</p>}>
        <Agenda searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}

async function Agenda({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const state = parseAgendaParams(await searchParams);
  // Filtros de data e ofertas ativas dependem do relógio.
  await connection();
  const now = new Date();
  const [events, cities, ufs, genres, suggestions] = await Promise.all([
    getEvents(state, now),
    getCities(),
    getUfs(),
    getGenres(),
    getSearchSuggestions(),
  ]);

  const today = dayKey(now);
  const tomorrow = dayKey(new Date(now.getTime() + 86_400_000));
  const days = groupByDay(events);

  return (
    <div className="flex flex-col gap-6">
      <AgendaFilters
        // Remonta o formulário quando a URL muda (ex.: "Limpar filtros").
        key={JSON.stringify(state)}
        state={state}
        cities={cities}
        ufs={ufs}
        genres={genres}
        artists={suggestions.artists}
        places={suggestions.places}
      />

      <p className="font-mono text-xs text-muted" aria-live="polite">
        {copy.explore.results(events.length)}
      </p>

      {events.length === 0 ? (
        <p className="text-sm">
          {copy.explore.empty}{" "}
          <span className="text-muted">{copy.explore.emptyHint}</span>{" "}
          {hasAgendaFilters(state) && (
            <Link href="/agenda" className="underline underline-offset-4">
              {copy.agenda.clear}
            </Link>
          )}
        </p>
      ) : (
        days.map(([key, list]) => (
          <section key={key} aria-labelledby={`dia-${key}`} className="flex flex-col gap-2">
            <h2 id={`dia-${key}`} className="flex items-baseline gap-2 text-lg font-semibold tracking-tight">
              {formatLongDate(list[0].starts_at)}
              {(key === today || key === tomorrow) && (
                <span className="font-mono text-xs font-normal uppercase tracking-wider text-muted">
                  {key === today ? copy.agenda.today : copy.agenda.tomorrow}
                </span>
              )}
            </h2>
            <EventList events={list} />
          </section>
        ))
      )}
    </div>
  );
}

function groupByDay(events: DanceEvent[]): [string, DanceEvent[]][] {
  const map = new Map<string, DanceEvent[]>();
  for (const e of events) {
    const key = dayKey(new Date(e.starts_at));
    map.set(key, [...(map.get(key) ?? []), e]);
  }
  return [...map.entries()];
}
