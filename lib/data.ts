/**
 * Camada de dados. Todo acesso a eventos passa por aqui.
 * Enquanto o Supabase não estiver configurado, lê data/demo-events.json.
 */
import demo from "@/data/demo-events.json";
import { dayKey, presetRange } from "./dates";
import { dateStamp } from "./event-format";
import type { SearchEvent } from "./search";
import { normalizeText } from "./text";
import type { City, DanceEvent, EventFilters, Genre, Organizer } from "./types";

/** Regra editorial: descrição curta e objetiva. */
export const DESCRIPTION_MAX_LENGTH = 800;

/** Estrelas da curadoria (1 a 5); sem nota, 3. */
export function eventStars(e: DanceEvent): number {
  return Math.min(5, Math.max(1, e.stars ?? 3));
}

// Ordem de data; no mesmo dia, mais estrelas primeiro.
const allEvents = (demo.events as DanceEvent[])
  .filter((e) => e.status === "published")
  .sort((a, b) => {
    const da = dayKey(new Date(a.starts_at));
    const db = dayKey(new Date(b.starts_at));
    if (da !== db) return da.localeCompare(db);
    return eventStars(b) - eventStars(a) || a.starts_at.localeCompare(b.starts_at);
  });

/**
 * Pontuação interna: estrelas × proximidade da data. O peso cai pela metade
 * a cada duas semanas de distância (1 nesta semana, ~0,5 em 14 dias, ~0,25 em 42).
 */
export function eventScore(e: DanceEvent, now: Date = new Date()): number {
  const days = Math.max(0, (new Date(e.starts_at).getTime() - now.getTime()) / 86_400_000);
  return eventStars(e) / (1 + days / 14);
}

/** Eventos do mais relevante para o menos (estrelas e data). */
export function rankByScore(events: DanceEvent[], now: Date = new Date()): DanceEvent[] {
  return [...events].sort((a, b) => eventScore(b, now) - eventScore(a, now) || a.starts_at.localeCompare(b.starts_at));
}

/** Mini tags de destaque: curtas, para caber numa linha acima do título. */
export const HIGHLIGHT_MAX_LENGTH = 20;

// Falha o build se algum evento violar o limite da descrição ou da mini tag.
for (const e of allEvents) {
  if (e.highlight && e.highlight.length > HIGHLIGHT_MAX_LENGTH) {
    throw new Error(`Evento ${e.id}: mini tag "${e.highlight}" passa de ${HIGHLIGHT_MAX_LENGTH} caracteres.`);
  }
  if (e.description.length > DESCRIPTION_MAX_LENGTH) {
    throw new Error(
      `Evento ${e.id}: descrição com ${e.description.length} caracteres (máximo ${DESCRIPTION_MAX_LENGTH}).`,
    );
  }
}

const byName = (a: { name: string }, b: { name: string }) =>
  a.name.localeCompare(b.name, "pt-BR");

export { normalizeText };

export function hasActiveOffer(e: DanceEvent, nowIso: string): boolean {
  return e.offers.some((o) => o.valid_until > nowIso);
}

/** Eventos que ainda não terminaram, com os filtros aplicados. */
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

/** Índice da busca do site: eventos futuros, com o que se procura (título, cidade, local, atrações, organizadores). */
export async function getSearchIndex(now: Date = new Date()): Promise<SearchEvent[]> {
  const events = rankByScore(await getEvents({}, now), now);
  return events.map((e) => {
    const { day, detail } = dateStamp(e, now);
    return {
      slug: e.slug,
      title: e.title,
      day,
      detail,
      city: e.city.name,
      uf: e.city.uf,
      venue: e.venue.name,
      lineup: e.lineup,
      organizers: e.organizers.map((o) => ({ slug: o.slug, name: o.name })),
      image_url: e.image_url,
    };
  });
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
 * Quatro destaques da página inicial: sempre os escolhidos à mão com `featured`
 * (na ordem). Se algum já passou, a vaga é coberta pela maior pontuação até
 * haver nova escolha (a tarefa agendada avisa no Monday).
 */
export async function getFeaturedEvents(now: Date = new Date(), count = 4): Promise<DanceEvent[]> {
  const upcoming = await getEvents({}, now);
  const chosen = upcoming
    .filter((e) => e.featured)
    .sort((a, b) => (a.featured ?? 9) - (b.featured ?? 9))
    .slice(0, count);
  const rest = rankByScore(upcoming.filter((e) => !chosen.includes(e)), now).slice(0, count - chosen.length);
  return [...chosen, ...rest];
}
