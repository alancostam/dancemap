import Link from "next/link";
import { connection } from "next/server";
import { copy } from "@/lib/copy";
import { getEvents } from "@/lib/data";
import { agendaHref, exploreHref } from "@/lib/filters";
import type { EventFilters } from "@/lib/types";
import { EventDayList } from "./event-day-list";
import { PillLink } from "./section-heading";

/** Corpo comum das landing pages de cidade e gênero (renderizado na requisição). */
export async function LandingEvents({
  filters,
  related,
  relatedTitle,
}: {
  filters: Pick<EventFilters, "cidade" | "genero">;
  related: { href: string; label: string }[];
  relatedTitle: string;
}) {
  await connection();
  const now = new Date();
  const events = await getEvents(filters, now);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-dotted border-black pb-3">
        <p className="text-[11px] uppercase tracking-wider text-black/60">{copy.landing.upcoming(events.length)}</p>
        <div className="flex flex-wrap gap-2">
          <PillLink href={exploreHref({ ...filters, view: "mapa" })}>{copy.landing.seeMap}</PillLink>
          <PillLink href={agendaHref(filters)}>{copy.landing.seeAgenda}</PillLink>
        </div>
      </div>
      {events.length ? (
        <EventDayList events={events} now={now} />
      ) : (
        <p className="text-xl">{copy.landing.empty}</p>
      )}
      {related.length > 0 && (
        <nav aria-label={relatedTitle} className="border-t border-dotted border-black pt-4">
          <p className="mb-2 text-[11px] uppercase tracking-wider text-black/60">{relatedTitle}</p>
          <ul className="flex flex-col">
            {related.map((r) => (
              <li key={r.href}>
                <Link href={r.href} className="text-xl leading-tight hover:underline">
                  {r.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </>
  );
}
