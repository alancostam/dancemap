import { copy } from "./copy";
import { dayKey, formatFullDate, formatLongDate, formatTime, formatWeekday } from "./dates";
import type { DanceEvent } from "./types";

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Evento de mais de um dia (só faz sentido quando o horário não foi divulgado). */
export function isMultiDay(e: DanceEvent): boolean {
  return Boolean(e.time_tbd) && dayKey(new Date(e.starts_at)) !== dayKey(new Date(e.ends_at));
}

/** "28 e 29/05/2027", "28/05 a 02/06/2027" */
function dayRange(e: DanceEvent): string {
  const [a, b] = [formatFullDate(e.starts_at), formatFullDate(e.ends_at)];
  const sameMonth = a.slice(3) === b.slice(3);
  const span =
    (new Date(e.ends_at).getTime() - new Date(e.starts_at).getTime()) / 86_400_000;
  const join = span < 2 ? " e " : " a ";
  return sameMonth ? `${a.slice(0, 2)}${join}${b}` : `${a.slice(0, 5)}${join}${b}`;
}

/** Linha curta para cards: "Sex, 04/12/2026 · 22h" */
export function formatWhenShort(e: DanceEvent): string {
  if (isMultiDay(e)) return dayRange(e);
  const date = `${cap(formatWeekday(e.starts_at))}, ${formatFullDate(e.starts_at)}`;
  return e.time_tbd ? date : `${date} · ${formatTime(e.starts_at)}`;
}

/** Linha completa: "Sexta-feira, 04/12/2026 · 22h às 06h" */
export function formatWhenLong(e: DanceEvent): string {
  if (isMultiDay(e)) {
    const days = `${cap(formatWeekday(e.starts_at))} a ${formatWeekday(e.ends_at)}`;
    return `${days}, ${dayRange(e)} · ${copy.event.timeUnknown}`;
  }
  const date = formatLongDate(e.starts_at);
  return e.time_tbd
    ? `${date} · ${copy.event.timeUnknown}`
    : `${date} · ${formatTime(e.starts_at)} às ${formatTime(e.ends_at)}`;
}

export function venueName(e: DanceEvent): string {
  return e.venue.name ?? copy.event.venueUnknown;
}

/** "Pista Clube · Balneário Camboriú, SC" */
export function placeLine(e: DanceEvent): string {
  return `${venueName(e)} · ${e.city.name}, ${e.city.uf}`;
}

/** "House / Techno", ou null se não informado. */
export function genresLine(e: DanceEvent): string | null {
  return e.genres.length ? e.genres.map((g) => g.name).join(" / ") : null;
}
