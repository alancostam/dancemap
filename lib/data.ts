/**
 * Camada de dados. Todo acesso a eventos passa por aqui.
 * Enquanto o Supabase não estiver configurado, lê data/demo-events.json.
 */
import demo from "@/data/demo-events.json";
import { dayKey, presetRange } from "./dates";
import type { City, DanceEvent, ExploreFilters, Genre } from "./types";

/** Regra editorial: descrição curta e objetiva. */
export const DESCRIPTION_MAX_LENGTH = 800;

const allEvents = (demo.events as DanceEvent[])
  .filter((e) => e.status === "published")
  .sort((a, b) => a.starts_at.localeCompare(b.starts_at));

// Falha o build se algum evento violar o limite da descrição.
for (const e of allEvents) {
  if (e.description.length > DESCRIPTION_MAX_LENGTH) {
    throw new Error(
      `Evento ${e.id}: descrição com ${e.description.length} caracteres (máximo ${DESCRIPTION_MAX_LENGTH}).`,
    );
  }
}

const byName = (a: { name: string }, b: { name: string }) =>
  a.name.localeCompare(b.name, "pt-BR");

/** Eventos que ainda não terminaram, com os filtros aplicados. */
export async function getEvents(
  filters: ExploreFilters = {},
  now: Date = new Date(),
): Promise<DanceEvent[]> {
  const range = filters.data ? presetRange(filters.data, now) : null;
  const nowIso = now.toISOString();

  return allEvents.filter((e) => {
    if (e.ends_at <= nowIso) return false;
    if (filters.cidade && e.city.slug !== filters.cidade) return false;
    if (filters.genero && !e.genres.some((g) => g.slug === filters.genero))
      return false;
    if (range) {
      const key = dayKey(new Date(e.starts_at));
      if (key < range.from || key > range.to) return false;
    }
    return true;
  });
}

export async function getCities(): Promise<City[]> {
  const map = new Map(allEvents.map((e) => [e.city.slug, e.city]));
  return [...map.values()].sort(byName);
}

export async function getGenres(): Promise<Genre[]> {
  const map = new Map(
    allEvents.flatMap((e) => e.genres).map((g) => [g.slug, g]),
  );
  return [...map.values()].sort(byName);
}

/** Verdadeiro enquanto houver qualquer registro de demonstração na base. */
export async function hasDemoData(): Promise<boolean> {
  return allEvents.some((e) => e.is_demo);
}
