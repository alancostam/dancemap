import type { DatePreset } from "./types";

export const TIME_ZONE = "America/Sao_Paulo";

const keyFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Data civil (AAAA-MM-DD) no fuso de São Paulo. */
export function dayKey(date: Date): string {
  return keyFormatter.format(date);
}

function addDays(key: string, days: number): string {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/** 0 = domingo … 6 = sábado, para uma data civil. */
function weekday(key: string): number {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

/** Intervalo inclusivo de datas civis para um filtro de data. */
export function presetRange(
  preset: DatePreset,
  now: Date,
): { from: string; to: string } {
  const today = dayKey(now);
  switch (preset) {
    case "hoje":
      return { from: today, to: today };
    case "amanha": {
      const t = addDays(today, 1);
      return { from: t, to: t };
    }
    case "fim-de-semana": {
      // Sexta a domingo da semana corrente; se já for fim de semana, de hoje até domingo.
      const wd = weekday(today);
      if (wd === 0) return { from: today, to: today };
      const sunday = addDays(today, 7 - wd);
      return { from: wd >= 5 ? today : addDays(today, 5 - wd), to: sunday };
    }
    case "7-dias":
      return { from: today, to: addDays(today, 6) };
    case "30-dias":
      return { from: today, to: addDays(today, 29) };
  }
}

function parts(date: Date, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("pt-BR", { timeZone: TIME_ZONE, ...options })
    .format(date)
    .replace(".", "");
}

/** "08 dez" */
export function formatShortDate(iso: string): string {
  const d = new Date(iso);
  return `${parts(d, { day: "2-digit" })} ${parts(d, { month: "short" })}`;
}

/** "sex" */
export function formatWeekday(iso: string): string {
  return parts(new Date(iso), { weekday: "short" });
}

/** "Sexta-feira, 08/12/2026" */
export function formatLongDate(iso: string): string {
  const wd = parts(new Date(iso), { weekday: "long" });
  return `${wd.charAt(0).toUpperCase()}${wd.slice(1)}, ${formatFullDate(iso)}`;
}

/** "08/12/2026" */
export function formatFullDate(iso: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: TIME_ZONE,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(iso));
}

/** "23h" ou "23h30" */
export function formatTime(iso: string): string {
  const [h, m] = new Intl.DateTimeFormat("pt-BR", {
    timeZone: TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  })
    .format(new Date(iso))
    .split(":");
  return m === "00" ? `${h}h` : `${h}h${m}`;
}

/** Fase do evento em relação ao momento atual. Chamar só após `connection()`. */
export function eventPhase(
  startsAt: string,
  endsAt: string,
  now: number = Date.now(),
): "upcoming" | "live" | "ended" {
  if (new Date(endsAt).getTime() <= now) return "ended";
  if (new Date(startsAt).getTime() <= now) return "live";
  return "upcoming";
}
