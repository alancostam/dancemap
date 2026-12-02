import { connection } from "next/server";
import { copy } from "@/lib/copy";
import { getRelatedEvents } from "@/lib/data";
import type { DanceEvent } from "@/lib/types";
import { EventList } from "./event-list";
import { SectionHeading } from "./section-heading";

export async function RelatedEvents({ event }: { event: DanceEvent }) {
  await connection();
  const related = await getRelatedEvents(event, new Date(), 3);
  if (related.length === 0) return null;
  return (
    <section className="flex flex-col gap-4 pt-4">
      <SectionHeading action={{ href: "/agenda", label: copy.event.seeAgenda }}>
        {copy.event.related}
      </SectionHeading>
      <EventList events={related} headingLevel="h3" />
    </section>
  );
}
