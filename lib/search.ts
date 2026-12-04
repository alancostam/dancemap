/**
 * Busca do site: eventos, atrações, locais e organizadores.
 * Roda no navegador sobre um índice pequeno dos eventos futuros (getSearchIndex em lib/data.ts).
 */
import { normalizeText } from "./text";

export type SearchEvent = {
  slug: string;
  title: string;
  /** Data no padrão dos cards: "27 DEZ" e "dom · 22h". */
  day: string;
  detail: string;
  city: string;
  uf: string;
  venue: string | null;
  lineup: string[];
  organizers: { slug: string; name: string }[];
  image_url: string | null;
};

export type SearchResults = {
  events: SearchEvent[];
  artists: { name: string; events: SearchEvent[] }[];
  venues: { name: string; city: string; events: SearchEvent[] }[];
  organizers: { slug: string; name: string; events: SearchEvent[] }[];
  total: number;
};

export const MIN_QUERY_LENGTH = 2;

const EMPTY: SearchResults = { events: [], artists: [], venues: [], organizers: [], total: 0 };

/** Todas as palavras da busca precisam aparecer no texto (sem acento, sem caixa). */
function matches(text: string, tokens: string[]): boolean {
  const n = normalizeText(text);
  return tokens.every((t) => n.includes(t));
}

export function searchEvents(items: SearchEvent[], query: string): SearchResults {
  const q = normalizeText(query);
  if (q.length < MIN_QUERY_LENGTH) return EMPTY;
  const tokens = q.split(/\s+/).filter(Boolean);

  const events = items.filter((e) => matches(`${e.title} ${e.city} ${e.uf}`, tokens));

  const artists = new Map<string, { name: string; events: SearchEvent[] }>();
  const venues = new Map<string, { name: string; city: string; events: SearchEvent[] }>();
  const organizers = new Map<string, { slug: string; name: string; events: SearchEvent[] }>();

  for (const e of items) {
    for (const a of e.lineup) {
      if (!matches(a, tokens)) continue;
      const key = normalizeText(a);
      const group = artists.get(key) ?? { name: a, events: [] };
      group.events.push(e);
      artists.set(key, group);
    }
    if (e.venue && matches(e.venue, tokens)) {
      const key = `${normalizeText(e.venue)}|${e.city}`;
      const group = venues.get(key) ?? { name: e.venue, city: `${e.city} · ${e.uf}`, events: [] };
      group.events.push(e);
      venues.set(key, group);
    }
    for (const o of e.organizers) {
      if (!matches(o.name, tokens)) continue;
      const group = organizers.get(o.slug) ?? { slug: o.slug, name: o.name, events: [] };
      group.events.push(e);
      organizers.set(o.slug, group);
    }
  }

  const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name, "pt-BR");
  const result = {
    events,
    artists: [...artists.values()].sort(byName),
    venues: [...venues.values()].sort(byName),
    organizers: [...organizers.values()].sort(byName),
  };
  return {
    ...result,
    total: result.events.length + result.artists.length + result.venues.length + result.organizers.length,
  };
}
