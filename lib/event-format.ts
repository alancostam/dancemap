import { dayKey, formatFullDate, formatLongDate, formatShortDate, formatTime, formatWeekday } from "./dates";
import { FEATURES } from "./features";
import type { DanceEvent } from "./types";

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const HOUR = 3_600_000;

/**
 * Último dia do evento. Festas que viram a madrugada (fim até ~8h) contam
 * como do dia em que começaram.
 */
function lastDayIso(e: DanceEvent): string {
  return new Date(new Date(e.ends_at).getTime() - 8 * HOUR).toISOString();
}

export function isMultiDay(e: DanceEvent): boolean {
  return dayKey(new Date(e.starts_at)) !== dayKey(new Date(lastDayIso(e)));
}

/** "28 e 29/05/2027", "28/05 a 02/06/2027" */
function dayRange(e: DanceEvent): string {
  const last = lastDayIso(e);
  const [a, b] = [formatFullDate(e.starts_at), formatFullDate(last)];
  const span = (new Date(dayKey(new Date(last))).getTime() - new Date(dayKey(new Date(e.starts_at))).getTime()) / (24 * HOUR);
  const join = span < 2 ? " e " : " a ";
  return a.slice(3) === b.slice(3) ? `${a.slice(0, 2)}${join}${b}` : `${a.slice(0, 5)}${join}${b}`;
}

/** "23h", "22h às 06h"; vazio se o horário não é conhecido. */
function timeSpan(e: DanceEvent): string {
  if (e.time_tbd) return "";
  if (e.end_tbd) return formatTime(e.starts_at);
  return `${formatTime(e.starts_at)} às ${formatTime(e.ends_at)}`;
}

/** Linha curta para cards: "Sex, 04/12/2026 · 22h" */
export function formatWhenShort(e: DanceEvent): string {
  if (isMultiDay(e)) return dayRange(e);
  const date = `${cap(formatWeekday(e.starts_at))}, ${formatFullDate(e.starts_at)}`;
  return e.time_tbd ? date : `${date} · ${formatTime(e.starts_at)}`;
}

/** Linha completa: "Sexta-feira, 04/12/2026 · 22h às 06h" (omite o que não se sabe). */
export function formatWhenLong(e: DanceEvent): string {
  if (isMultiDay(e)) {
    const days = `${cap(formatWeekday(e.starts_at))} a ${formatWeekday(lastDayIso(e))}`;
    return `${days}, ${dayRange(e)}`;
  }
  const t = timeSpan(e);
  return t ? `${formatLongDate(e.starts_at)} · ${t}` : formatLongDate(e.starts_at);
}

/** "Pista Clube · Balneário Camboriú, SC" ou só a cidade, se o local não é conhecido. */
export function placeLine(e: DanceEvent): string {
  const city = `${e.city.name}, ${e.city.uf}`;
  return e.venue.name ? `${e.venue.name} · ${city}` : city;
}

/** "Florianópolis · SC": segunda informação mais importante, depois do título e da data. */
export function cityLine(e: DanceEvent): string {
  return `${e.city.name} · ${e.city.uf}`;
}

/** "House / Techno", ou null. */
export function genresLine(e: DanceEvent): string | null {
  if (!FEATURES.GENRES) return null;
  return e.genres.length ? e.genres.map((g) => g.name).join(" / ") : null;
}

const clean = (s: string) => s.replace(".", "");

/**
 * Data em dois níveis para os cards: o dia em destaque ("04 dez", "09–10 abr")
 * e o complemento pequeno ("sex · 22h", "sex e sáb · 2027").
 */
export function dateStamp(e: DanceEvent, now: Date | null = new Date()): { day: string; detail: string } {
  // now = null: sempre mostra o ano (páginas estáticas, que não podem ler o relógio).
  const year = formatFullDate(e.starts_at).slice(6);
  const suffix = !now || year !== formatFullDate(now.toISOString()).slice(6) ? ` · ${year}` : "";
  if (isMultiDay(e)) {
    const last = lastDayIso(e);
    const [a, b] = [clean(formatShortDate(e.starts_at)), clean(formatShortDate(last))];
    const sameMonth = a.slice(3) === b.slice(3);
    const day = sameMonth ? `${a.slice(0, 2)}–${b}` : `${a}–${b}`;
    const span = (new Date(dayKey(new Date(last))).getTime() - new Date(dayKey(new Date(e.starts_at))).getTime()) / (24 * HOUR);
    const join = span < 2 ? " e " : " a ";
    return { day, detail: `${formatWeekday(e.starts_at)}${join}${formatWeekday(last)}${suffix}`.replace(/\./g, "") };
  }
  const time = e.time_tbd ? "" : ` · ${formatTime(e.starts_at)}`;
  return { day: clean(formatShortDate(e.starts_at)), detail: `${formatWeekday(e.starts_at).replace(".", "")}${time}${suffix}` };
}
