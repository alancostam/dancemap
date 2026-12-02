"use client";

import { useRouter } from "next/navigation";
import { useTransition, type FormEvent } from "react";
import { copy } from "@/lib/copy";
import {
  agendaHref,
  DATE_PRESETS,
  parseAgendaParams,
  type AgendaState,
} from "@/lib/filters";
import type { City, Genre } from "@/lib/types";

const field =
  "w-full rounded-full border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted hover:border-ink focus:border-ink focus:outline-none";
const legend = "mb-1.5 font-mono text-[11px] uppercase tracking-wider text-muted";

/**
 * Formulário GET: funciona sem JavaScript; com JavaScript, aplica os
 * filtros ao mudar um campo e mantém a URL limpa (sem parâmetros vazios).
 */
export function AgendaFilters({
  state,
  cities,
  ufs,
  genres,
  artists,
  places,
}: {
  state: AgendaState;
  cities: City[];
  ufs: string[];
  genres: Genre[];
  artists: string[];
  places: string[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const apply = (form: HTMLFormElement) => {
    const data = Object.fromEntries(
      [...new FormData(form).entries()].map(([k, v]) => [k, String(v)]),
    );
    const href = agendaHref(parseAgendaParams(data));
    startTransition(() => router.push(href, { scroll: false }));
  };

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    apply(e.currentTarget);
  };
  // Campos de escolha aplicam na hora; os de texto, ao enviar.
  const onChange = (e: FormEvent<HTMLFormElement>) => {
    const t = e.target as HTMLInputElement;
    if (t.type !== "text" && t.type !== "search") apply(e.currentTarget);
  };

  const advanced = [state.cidade, state.uf, state.genero, state.artista, state.local, state.preco, state.oferta].filter(Boolean).length;

  return (
    <form
      action="/agenda"
      method="get"
      onSubmit={onSubmit}
      onChange={onChange}
      aria-busy={pending}
      className={`flex flex-col gap-3 ${pending ? "opacity-70" : ""}`}
    >
      <fieldset className="min-w-0">
        <legend className="sr-only">{copy.filters.date}</legend>
        <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
          {[undefined, ...DATE_PRESETS].map((p) => (
            <label key={p ?? "todas"} className="relative shrink-0">
              <input
                type="radio"
                name="data"
                value={p ?? ""}
                defaultChecked={state.data === p}
                className="peer sr-only"
              />
              <span className="block cursor-pointer rounded-full border border-line bg-surface px-3 py-1.5 text-sm hover:border-ink peer-checked:border-ink peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:ring-2 peer-focus-visible:ring-ink/40">
                {p ? copy.filters.presets[p] : copy.filters.anyDate}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <details open={advanced > 0} className="group border-y border-line py-2">
        <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium [&::-webkit-details-marker]:hidden">
          <span>
            {copy.agenda.moreFilters}
            {advanced > 0 && (
              <span className="ml-2 font-mono text-xs text-muted">
                {copy.agenda.activeCount(advanced)}
              </span>
            )}
          </span>
          <span aria-hidden="true" className="transition-transform group-open:rotate-45">
            +
          </span>
        </summary>

        <div className="grid grid-cols-1 gap-3 pt-3 sm:grid-cols-2 lg:grid-cols-4">
          <label>
            <span className={`block ${legend}`}>{copy.filters.city}</span>
            <select name="cidade" defaultValue={state.cidade ?? ""} className={field}>
              <option value="">{copy.filters.anyCity}</option>
              {cities.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name} · {c.uf}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className={`block ${legend}`}>{copy.agenda.uf}</span>
            <select name="uf" defaultValue={state.uf ?? ""} className={field}>
              <option value="">{copy.agenda.anyUf}</option>
              {ufs.map((uf) => (
                <option key={uf} value={uf}>
                  {uf}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className={`block ${legend}`}>{copy.filters.genre}</span>
            <select name="genero" defaultValue={state.genero ?? ""} className={field}>
              <option value="">{copy.filters.anyGenre}</option>
              {genres.map((g) => (
                <option key={g.slug} value={g.slug}>
                  {g.name}
                </option>
              ))}
            </select>
          </label>
          <fieldset className="min-w-0">
            <legend className={legend}>{copy.agenda.price}</legend>
            <div className="flex gap-1.5">
              {(
                [
                  ["", copy.agenda.anyPrice],
                  ["gratuito", copy.agenda.free],
                  ["pago", copy.agenda.paid],
                ] as const
              ).map(([v, l]) => (
                <label key={v} className="relative">
                  <input
                    type="radio"
                    name="preco"
                    value={v}
                    defaultChecked={(state.preco ?? "") === v}
                    className="peer sr-only"
                  />
                  <span className="block cursor-pointer rounded-full border border-line bg-surface px-3 py-2 text-sm hover:border-ink peer-checked:border-ink peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:ring-2 peer-focus-visible:ring-ink/40">
                    {l}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <label>
            <span className={`block ${legend}`}>{copy.agenda.artist}</span>
            <input
              type="search"
              name="artista"
              list="agenda-artists"
              defaultValue={state.artista ?? ""}
              placeholder={copy.agenda.artistPlaceholder}
              className={field}
            />
            <datalist id="agenda-artists">
              {artists.map((a) => (
                <option key={a} value={a} />
              ))}
            </datalist>
          </label>
          <label className="sm:col-span-1 lg:col-span-2">
            <span className={`block ${legend}`}>{copy.agenda.place}</span>
            <input
              type="search"
              name="local"
              list="agenda-places"
              defaultValue={state.local ?? ""}
              placeholder={copy.agenda.placePlaceholder}
              className={field}
            />
            <datalist id="agenda-places">
              {places.map((p) => (
                <option key={p} value={p} />
              ))}
            </datalist>
          </label>
          <label className="flex items-center gap-2 self-end py-2 text-sm">
            <input
              type="checkbox"
              name="oferta"
              value="1"
              defaultChecked={state.oferta}
              className="h-4 w-4 accent-[var(--offer)]"
            />
            <span>{copy.agenda.withOffer}</span>
          </label>
        </div>

        <div className="flex items-center gap-4 pt-3">
          <button
            type="submit"
            className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-paper hover:opacity-90"
          >
            {copy.agenda.submit}
          </button>
          {advanced > 0 && (
            <a href="/agenda" className="text-sm underline underline-offset-4">
              {copy.agenda.clear}
            </a>
          )}
        </div>
      </details>
    </form>
  );
}
