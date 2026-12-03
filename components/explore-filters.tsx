"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { copy } from "@/lib/copy";
import { DATE_PRESETS, filtersHref, type ExploreState } from "@/lib/filters";
import type { City, DatePreset, Genre } from "@/lib/types";

export function ExploreFilters({
  base = "/mapa",
  state,
  cities,
  genres,
}: {
  /** Página onde os filtros se aplicam: Agenda ("/") ou Mapa ("/mapa"). */
  base?: "/" | "/mapa";
  state: ExploreState;
  cities: City[];
  genres: Genre[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const go = (patch: Partial<ExploreState>) => {
    const href = filtersHref(base, { ...state, evento: undefined, foco: undefined, ...patch });
    startTransition(() => router.push(href, { scroll: false }));
  };

  // Datas como texto (ativa em negrito e sublinhada), sem pílulas: menos cara de painel.
  const chip = (active: boolean) =>
    `shrink-0 border-b-2 py-1 text-sm transition-colors ${
      active ? "border-black font-bold text-black" : "border-transparent text-black/60 hover:text-black"
    }`;

  const select =
    "w-full appearance-none border-b border-black bg-transparent py-1 pl-0 pr-6 text-sm text-black focus:outline-none md:min-w-48";

  return (
    <div
      role="group"
      aria-label={copy.filters.label}
      aria-busy={pending}
      className={`flex min-w-0 flex-col gap-2 md:flex-row md:items-center ${pending ? "opacity-70" : ""}`}
    >
      <div
        className="no-scrollbar -mx-4 flex min-w-0 gap-5 overflow-x-auto px-4 md:mx-0 md:flex-1 md:px-0"
        role="radiogroup"
        aria-label={copy.filters.date}
      >
        <button
          type="button"
          role="radio"
          aria-checked={!state.data}
          className={chip(!state.data)}
          onClick={() => go({ data: undefined })}
        >
          {copy.filters.anyDate}
        </button>
        {DATE_PRESETS.map((p: DatePreset) => (
          <button
            key={p}
            type="button"
            role="radio"
            aria-checked={state.data === p}
            className={chip(state.data === p)}
            onClick={() => go({ data: state.data === p ? undefined : p })}
          >
            {copy.filters.presets[p]}
          </button>
        ))}
      </div>

      <div className={`grid gap-1.5 md:flex md:shrink-0 ${genres.length > 0 ? "grid-cols-2" : "grid-cols-1"}`}>
        <label className="relative">
          <span className="sr-only">{copy.filters.city}</span>
          <select
            className={select}
            value={state.cidade ?? ""}
            onChange={(e) => go({ cidade: e.target.value || undefined })}
          >
            <option value="">{copy.filters.anyCity}</option>
            {cities.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name} · {c.uf}
              </option>
            ))}
          </select>
          <Caret />
        </label>
        {genres.length > 0 && (
        <label className="relative">
            <span className="sr-only">{copy.filters.genre}</span>
            <select
              className={select}
              value={state.genero ?? ""}
              onChange={(e) => go({ genero: e.target.value || undefined })}
            >
              <option value="">{copy.filters.anyGenre}</option>
              {genres.map((g) => (
                <option key={g.slug} value={g.slug}>
                  {g.name}
                </option>
              ))}
            </select>
            <Caret />
          </label>
        )}
      </div>
    </div>
  );
}

function Caret() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 10 6"
      className="pointer-events-none absolute right-0.5 top-1/2 h-1.5 w-2.5 -translate-y-1/2"
    >
      <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
