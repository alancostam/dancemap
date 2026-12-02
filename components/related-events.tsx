import Link from "next/link";
import { connection } from "next/server";
import { copy } from "@/lib/copy";
import { getRelatedEvents } from "@/lib/data";
import { placeLine } from "@/lib/event-format";
import { eventPath } from "@/lib/site";
import type { DanceEvent } from "@/lib/types";
import { DemoBadge } from "./demo-badge";
import { EventArt } from "./event-art";

export async function RelatedEvents({ event }: { event: DanceEvent }) {
  await connection();
  const related = await getRelatedEvents(event);
  if (related.length === 0) return null;
  return (
    <section className="border-t border-line pt-6">
      <h2 className="mb-3 font-mono text-xs uppercase tracking-wider text-muted">
        {copy.event.related}
      </h2>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {related.map((e) => (
          <li key={e.id}>
            <Link href={eventPath(e.slug)} className="group flex gap-3">
              <EventArt event={e} />
              <span className="flex min-w-0 flex-col gap-1">
                {e.is_demo && <DemoBadge className="self-start" />}
                <span className="font-semibold leading-tight group-hover:underline">
                  {e.title}
                </span>
                <span className="text-sm text-muted">
                  {placeLine(e)}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
