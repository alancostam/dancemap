import { copy } from "@/lib/copy";
import { dayKey, formatLongDate } from "@/lib/dates";
import type { DanceEvent } from "@/lib/types";
import { EventList } from "./event-list";

/** Eventos agrupados por dia, com marcação de hoje e amanhã. */
export function EventDayList({ events, now }: { events: DanceEvent[]; now: Date }) {
  const today = dayKey(now);
  const tomorrow = dayKey(new Date(now.getTime() + 86_400_000));
  const days = new Map<string, DanceEvent[]>();
  for (const e of events) {
    const key = dayKey(new Date(e.starts_at));
    days.set(key, [...(days.get(key) ?? []), e]);
  }
  return (
    <div className="flex flex-col gap-6">
      {[...days.entries()].map(([key, list]) => (
        <section key={key} aria-labelledby={`dia-${key}`} className="flex flex-col gap-2">
          <h2
            id={`dia-${key}`}
            className="flex items-baseline gap-2 text-lg font-semibold tracking-tight"
          >
            {formatLongDate(list[0].starts_at)}
            {(key === today || key === tomorrow) && (
              <span className="font-mono text-xs font-normal uppercase tracking-wider text-muted">
                {key === today ? copy.agenda.today : copy.agenda.tomorrow}
              </span>
            )}
          </h2>
          <EventList events={list} />
        </section>
      ))}
    </div>
  );
}
