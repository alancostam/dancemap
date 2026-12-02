/**
 * Camada de dados. Todo acesso a eventos passa por aqui.
 * Enquanto o Supabase não estiver configurado, lê data/demo-events.json.
 */
import demo from "@/data/demo-events.json";
import { dayKey, presetRange } from "./dates";
import type { City, DanceEvent, EventFilters, Genre, Organizer } from "./types";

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
/** Minúsculas e sem acentos, para busca textual. */
export function normalizeText(s: string): string {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

export function hasActiveOffer(e: DanceEvent, nowIso: string): boolean {
  return e.offers.some((o) => o.valid_until > nowIso);
}

export async function getEvents(
  filters: EventFilters = {},
  now: Date = new Date(),
): Promise<DanceEvent[]> {
  const range = filters.data ? presetRange(filters.data, now) : null;
  const nowIso = now.toISOString();
  const artista = filters.artista ? normalizeText(filters.artista) : "";
  const local = filters.local ? normalizeText(filters.local) : "";

  return allEvents.filter((e) => {
    if (e.ends_at <= nowIso) return false;
    if (filters.cidade && e.city.slug !== filters.cidade) return false;
    if (filters.uf && e.city.uf !== filters.uf) return false;
    if (filters.preco === "gratuito" && !e.is_free && e.price_min !== 0) return false;
    if (filters.preco === "pago" && e.is_free) return false;
    if (filters.oferta && !hasActiveOffer(e, nowIso)) return false;
    if (artista && !e.lineup.some((a) => normalizeText(a).includes(artista)))
      return false;
    if (
      local &&
      ![e.venue.name, e.title, ...e.organizers.map((o) => o.name)].some(
        (s) => s && normalizeText(s).includes(local),
      )
    )
      return false;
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

export async function getUfs(): Promise<string[]> {
  return [...new Set(allEvents.map((e) => e.city.uf))].sort();
}

/** Sugestões para os campos de busca da agenda. */
export async function getSearchSuggestions(): Promise<{
  artists: string[];
  places: string[];
}> {
  const sort = (xs: string[]) =>
    [...new Set(xs)].sort((a, b) => a.localeCompare(b, "pt-BR"));
  return {
    artists: sort(allEvents.flatMap((e) => e.lineup)),
    places: sort(
      allEvents.flatMap((e) => [e.venue.name, ...e.organizers.map((o) => o.name)]).filter(
        (s): s is string => Boolean(s),
      ),
    ),
  };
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

/** Evento por slug, inclusive os já encerrados (a página informa o status). */
export async function getEventBySlug(slug: string): Promise<DanceEvent | null> {
  return allEvents.find((e) => e.slug === slug) ?? null;
}

export async function getEventById(id: string): Promise<DanceEvent | null> {
  return allEvents.find((e) => e.id === id) ?? null;
}

export async function getOfferById(
  offerId: string,
): Promise<{ event: DanceEvent; offer: DanceEvent["offers"][number] } | null> {
  for (const event of allEvents) {
    const offer = event.offers.find((o) => o.id === offerId);
    if (offer) return { event, offer };
  }
  return null;
}

/** Slugs para pré-renderização das páginas de evento. */
export async function getEventSlugs(): Promise<string[]> {
  return allEvents.map((e) => e.slug);
}

/** Próximos eventos na mesma cidade ou com algum gênero em comum. */
export async function getRelatedEvents(
  event: DanceEvent,
  now: Date = new Date(),
  limit = 4,
): Promise<DanceEvent[]> {
  const upcoming = await getEvents({}, now);
  const genres = new Set(event.genres.map((g) => g.slug));
  return upcoming
    .filter((e) => e.id !== event.id)
    .map((e) => ({
      e,
      score:
        (e.city.slug === event.city.slug ? 2 : 0) +
        (e.genres.some((g) => genres.has(g.slug)) ? 1 : 0),
    }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.e.starts_at.localeCompare(b.e.starts_at))
    .slice(0, limit)
    .map((x) => x.e);
}

export type TicketClick = {
  kind: "event" | "offer";
  eventId: string;
  offerId?: string;
  referer: string | null;
  userAgent: string | null;
};

/**
 * Registra o clique de saída para o link oficial de ingresso.
 * Sem Supabase, vai para o log do servidor (visível nos logs da Vercel).
 */
export async function recordTicketClick(click: TicketClick): Promise<void> {
  console.log(
    JSON.stringify({ type: "ticket_click", at: new Date().toISOString(), ...click }),
  );
}

/** Mínimo de eventos futuros para uma página de cidade ou gênero ser indexável. */
export const MIN_INDEXABLE_EVENTS = 3;

export async function getCityBySlug(slug: string): Promise<City | null> {
  return (await getCities()).find((c) => c.slug === slug) ?? null;
}

export async function getGenreBySlug(slug: string): Promise<Genre | null> {
  return (await getGenres()).find((g) => g.slug === slug) ?? null;
}

/** Eventos publicados e reais (não demo), para o sitemap. */
export async function getIndexableEvents(): Promise<DanceEvent[]> {
  return allEvents.filter((e) => !e.is_demo);
}

/** Todos os produtores com pelo menos um evento publicado. */
export async function getOrganizers(): Promise<Organizer[]> {
  const map = new Map(allEvents.flatMap((e) => e.organizers).map((o) => [o.slug, o]));
  return [...map.values()].sort(byName);
}

export async function getOrganizerBySlug(slug: string): Promise<Organizer | null> {
  return (await getOrganizers()).find((o) => o.slug === slug) ?? null;
}

/** Eventos de um produtor: futuros (em ordem) e passados (do mais recente). */
export async function getOrganizerEvents(
  slug: string,
  now: Date = new Date(),
): Promise<{ upcoming: DanceEvent[]; past: DanceEvent[] }> {
  const nowIso = now.toISOString();
  const mine = allEvents.filter((e) => e.organizers.some((o) => o.slug === slug));
  return {
    upcoming: mine.filter((e) => e.ends_at > nowIso),
    past: mine.filter((e) => e.ends_at <= nowIso).reverse(),
  };
}

/**
 * Quatro destaques da página inicial: os marcados com `featured` (na ordem),
 * completados pelos próximos eventos para o topo nunca ficar vazio.
 */
export async function getFeaturedEvents(now: Date = new Date(), count = 4): Promise<DanceEvent[]> {
  const upcoming = await getEvents({}, now);
  const chosen = upcoming
    .filter((e) => e.featured)
    .sort((a, b) => (a.featured ?? 9) - (b.featured ?? 9))
    .slice(0, count);
  const rest = upcoming.filter((e) => !chosen.includes(e)).slice(0, count - chosen.length);
  return [...chosen, ...rest];
}
