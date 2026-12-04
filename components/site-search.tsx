"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { copy } from "@/lib/copy";
import { MIN_QUERY_LENGTH, searchEvents, type SearchEvent } from "@/lib/search";
import { eventPath, organizerPath } from "@/lib/site";
import { SearchIcon } from "./search-icon";

/** Busca do site com resultados instantâneos, agrupados por tipo. A consulta fica na URL (?q=). */
export function SiteSearch({
  items,
  initialQuery,
  suggestions,
}: {
  items: SearchEvent[];
  initialQuery: string;
  suggestions: string[];
}) {
  const [query, setQuery] = useState(initialQuery);
  const results = useMemo(() => searchEvents(items, query), [items, query]);
  const trimmed = query.trim();

  // Mantém a URL em sincronia sem recarregar a página (link compartilhável, voltar funciona).
  useEffect(() => {
    const url = trimmed ? `/busca?q=${encodeURIComponent(trimmed)}` : "/busca";
    window.history.replaceState(null, "", url);
  }, [trimmed]);

  const status =
    trimmed.length === 0
      ? ""
      : trimmed.length < MIN_QUERY_LENGTH
        ? copy.search.tooShort
        : copy.search.count(results.total);

  return (
    <div className="flex flex-col gap-8">
      <form role="search" onSubmit={(ev) => ev.preventDefault()} className="relative">
        <label htmlFor="busca" className="sr-only">
          {copy.search.label}
        </label>
        <input
          id="busca"
          type="search"
          autoFocus
          autoComplete="off"
          enterKeyHint="search"
          value={query}
          onChange={(ev) => setQuery(ev.target.value)}
          placeholder={copy.search.placeholder}
          className="w-full border-b-2 border-black bg-transparent pb-3 pr-10 text-2xl font-bold uppercase leading-tight tracking-tight placeholder:normal-case placeholder:font-normal placeholder:tracking-normal placeholder:text-lg placeholder:text-black/35 focus:outline-none md:text-4xl md:placeholder:text-4xl [&::-webkit-search-cancel-button]:hidden"
        />
        <SearchIcon className="pointer-events-none absolute bottom-4 right-0 h-6 w-6 md:h-7 md:w-7" />
      </form>

      <p aria-live="polite" className="-mt-5 text-xs uppercase tracking-wider text-black/60">
        {status}
      </p>

      {trimmed.length < MIN_QUERY_LENGTH ? (
        <div className="flex flex-col gap-4">
          <p className="max-w-xl text-black/70">{copy.search.hint}</p>
          {suggestions.length > 0 && (
            <div className="flex flex-col gap-3">
              <p className="text-xs uppercase tracking-wider text-black/60">{copy.search.suggestions}</p>
              <ul className="flex flex-wrap gap-2">
                {suggestions.map((s) => (
                  <li key={s}>
                    <button
                      type="button"
                      onClick={() => setQuery(s)}
                      className="bg-black/[0.06] px-3 py-2 text-sm hover:bg-black hover:text-white"
                    >
                      {s}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ) : results.total === 0 ? (
        <div className="flex flex-col gap-1">
          <p className="text-lg">{copy.search.empty(trimmed)}</p>
          <p className="text-black/60">{copy.search.emptyTip}</p>
        </div>
      ) : (
        <div className="grid gap-x-10 gap-y-10 lg:grid-cols-2">
          {results.events.length > 0 && (
            <Group title={copy.search.events} count={results.events.length}>
              {results.events.map((e) => (
                <EventRow key={e.slug} e={e} />
              ))}
            </Group>
          )}
          {results.artists.length > 0 && (
            <Group title={copy.search.artists} count={results.artists.length}>
              {results.artists.map((a) => (
                <li key={a.name} className="flex flex-col gap-1 border-b border-dotted border-black py-3">
                  <p className="text-lg font-bold uppercase leading-tight tracking-tight">{a.name}</p>
                  <ul className="flex flex-col">
                    {a.events.map((e) => (
                      <EventRow key={e.slug} e={e} compact />
                    ))}
                  </ul>
                </li>
              ))}
            </Group>
          )}
          {results.venues.length > 0 && (
            <Group title={copy.search.venues} count={results.venues.length}>
              {results.venues.map((v) => (
                <li key={`${v.name}|${v.city}`} className="flex flex-col gap-1 border-b border-dotted border-black py-3">
                  <p className="text-lg font-bold uppercase leading-tight tracking-tight">
                    {v.name}
                    <span className="ml-2 text-xs font-normal tracking-wider text-black/60">{v.city}</span>
                  </p>
                  <ul className="flex flex-col">
                    {v.events.map((e) => (
                      <EventRow key={e.slug} e={e} compact />
                    ))}
                  </ul>
                </li>
              ))}
            </Group>
          )}
          {results.organizers.length > 0 && (
            <Group title={copy.search.organizers} count={results.organizers.length}>
              {results.organizers.map((o) => (
                <li key={o.slug} className="border-b border-dotted border-black">
                  <Link
                    href={organizerPath(o.slug)}
                    className="org-seal group flex items-baseline justify-between gap-4 py-3"
                  >
                    <span className="inline-flex items-baseline gap-2 text-lg font-bold uppercase leading-tight tracking-[0.06em]">
                      <svg aria-hidden="true" viewBox="0 0 3 2" shapeRendering="crispEdges" className="-ml-[12px] h-[12px] w-[18px] shrink-0 self-center">
                        <rect x="0" y="1" width="1.06" height="1.06" className="org-seal-px org-seal-px-1 fill-green" />
                        <rect x="1" y="1" width="1.06" height="1.06" className="org-seal-px org-seal-px-2 fill-green" />
                        <rect x="2" y="0" width="1.06" height="1.06" className="fill-green" />
                      </svg>
                      <span className="org-seal-name">{o.name}</span>
                    </span>
                    <span className="shrink-0 text-xs uppercase tracking-wider text-black/60">
                      {copy.search.organizerEvents(o.events.length)}
                      <span aria-hidden="true" className="ml-2 inline-block transition-transform group-hover:translate-x-1 motion-reduce:transition-none">
                        →
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </Group>
          )}
        </div>
      )}
    </div>
  );
}

function Group({ title, count, children }: { title: string; count: number; children: React.ReactNode }) {
  return (
    <section className="flex flex-col">
      <h2 className="flex items-baseline justify-between border-b border-black pb-2 text-xs uppercase tracking-wider">
        <span className="font-bold">{title}</span>
        <span className="text-black/60">{count}</span>
      </h2>
      <ul className="flex flex-col">{children}</ul>
    </section>
  );
}

/** Linha de evento: flyer pequeno, data no padrão dos cards, título e cidade. */
function EventRow({ e, compact = false }: { e: SearchEvent; compact?: boolean }) {
  return (
    <li className={compact ? "" : "border-b border-dotted border-black"}>
      <Link href={eventPath(e.slug)} className={`group grid grid-cols-[3rem_minmax(0,1fr)] items-center gap-3 ${compact ? "py-2" : "py-3"}`}>
        {e.image_url ? (
          <Image src={e.image_url} alt="" width={96} height={128} className="aspect-[3/4] w-12 bg-black/[0.04] object-cover" />
        ) : (
          <span aria-hidden="true" className="flex aspect-[3/4] w-12 items-end bg-green p-1 text-sm leading-none text-sage">
            {e.day.slice(0, 2)}
          </span>
        )}
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="flex flex-wrap items-baseline gap-x-2">
            <span className="whitespace-nowrap text-xl uppercase leading-none tracking-tight text-green">{e.day}</span>
            <span className="text-[11px] uppercase tracking-wider">{e.detail}</span>
          </span>
          <span className="truncate font-bold uppercase leading-tight tracking-tight group-hover:underline">{e.title}</span>
          <span className="truncate text-sm text-black/60">
            {[e.venue, `${e.city} · ${e.uf}`].filter(Boolean).join(" · ")}
          </span>
        </span>
      </Link>
    </li>
  );
}
