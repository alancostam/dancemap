import Link from "next/link";
import { copy } from "@/lib/copy";
import { formatFullDate, formatTime, formatWeekday } from "@/lib/dates";
import { exploreHref } from "@/lib/filters";
import { formatEventPrice } from "@/lib/money";
import { eventPath } from "@/lib/site";
import type { DanceEvent } from "@/lib/types";
import { DemoBadge } from "./demo-badge";
import { EventDateTile } from "./event-date-tile";
import { OfferTag } from "./offer-tag";

export function EventList({
  events,
  mapHref = (e) => exploreHref({ view: "mapa", evento: e.slug }),
}: {
  events: DanceEvent[];
  /** Destino do link "Ver no mapa" de cada evento. */
  mapHref?: (e: DanceEvent) => string;
}) {
  return (
    <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
      {events.map((e) => (
        <li key={e.id} className="flex gap-3 border border-line bg-paper p-3 md:p-4">
          <EventDateTile startsAt={e.starts_at} />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-base font-semibold leading-tight tracking-tight">
                <Link href={eventPath(e.slug)} className="hover:underline">
                  {e.title}
                </Link>
              </h2>
              {e.is_demo && <DemoBadge className="shrink-0" />}
            </div>
            <p className="text-sm text-muted">
              <span className="capitalize">{formatWeekday(e.starts_at)}</span>,{" "}
              {formatFullDate(e.starts_at)} · {formatTime(e.starts_at)}
            </p>
            <p className="truncate text-sm">
              {e.venue.name} · {e.city.name}, {e.city.uf}
            </p>
            <p className="font-mono text-[11px] uppercase tracking-wider text-muted">
              {e.genres.map((g) => g.name).join(" / ")}
            </p>
            <div className="mt-auto flex flex-wrap items-end justify-between gap-2 pt-1">
              <div className="flex flex-col gap-0.5">
                <p className="text-sm font-medium">{formatEventPrice(e)}</p>
                {e.offers.map((o) => (
                  <OfferTag key={o.id} offer={o} />
                ))}
              </div>
              <Link
                href={mapHref(e)}
                scroll={false}
                className="text-sm underline underline-offset-4 hover:no-underline"
              >
                {copy.explore.showOnMap}
              </Link>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
