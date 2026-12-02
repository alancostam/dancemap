import type { Metadata } from "next";
import { PixelLoader, StepRule } from "@/components/brand-graphics";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { AgendaFilters } from "@/components/agenda-filters";
import { EventDayList } from "@/components/event-day-list";
import { copy } from "@/lib/copy";
import {
  getCities,
  getEvents,
  getGenres,
  getSearchSuggestions,
  getUfs,
} from "@/lib/data";
import { hasAgendaFilters, parseAgendaParams } from "@/lib/filters";

export const metadata: Metadata = {
  title: copy.agenda.title,
  description: copy.agenda.description,
  alternates: { canonical: "/agenda" },
};

export default function AgendaPage(props: PageProps<"/agenda">) {
  return (
    <main className="w-full px-4 pb-16 pt-4 md:px-6">
      <header className="mb-6 grid gap-3 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-8">
        <h1 className="text-[clamp(2rem,9vw,4.5rem)] font-bold uppercase leading-[0.9] tracking-tight">
          {copy.agenda.heading}
        </h1>
        <p className="text-xl leading-snug lg:pt-2">{copy.agenda.intro}</p>
      </header>
      <StepRule />
      <Suspense fallback={<PixelLoader label={copy.explore.loading} className="py-16" />}>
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


  return (
    <div className="flex flex-col gap-8">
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

      <p className="text-[11px] uppercase tracking-wider text-black/60" aria-live="polite">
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
        <EventDayList events={events} now={now} />
      )}
    </div>
  );
}

