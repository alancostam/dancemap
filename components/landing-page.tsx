import Link from "next/link";
import { connection } from "next/server";
import { copy } from "@/lib/copy";
import { getEvents } from "@/lib/data";
import { agendaHref, exploreHref } from "@/lib/filters";
import type { EventFilters } from "@/lib/types";
import { EventDayList } from "./event-day-list";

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
      <div className="flex flex-wrap items-center justify-between gap-3 border-y border-line py-3">
        <p className="font-mono text-xs text-muted">{copy.landing.upcoming(events.length)}</p>
        <div className="flex gap-4 text-sm">
          <Link href={exploreHref({ ...filters, view: "mapa" })} className="underline underline-offset-4">
            {copy.landing.seeMap}
          </Link>
          <Link href={agendaHref(filters)} className="underline underline-offset-4">
            {copy.landing.seeAgenda}
          </Link>
        </div>
      </div>
      {events.length ? (
        <EventDayList events={events} now={now} />
      ) : (
        <p className="text-sm text-muted">{copy.landing.empty}</p>
      )}
      {related.length > 0 && (
        <nav aria-label={relatedTitle} className="border-t border-line pt-6">
          <h2 className="mb-2 font-mono text-xs uppercase tracking-wider text-muted">
            {relatedTitle}
          </h2>
          <ul className="flex flex-wrap gap-1.5">
            {related.map((r) => (
              <li key={r.href}>
                <Link
                  href={r.href}
                  className="block rounded-full border border-line bg-surface px-3 py-1.5 text-sm hover:border-ink"
                >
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
