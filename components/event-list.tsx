import Link from "next/link";
import { copy } from "@/lib/copy";
import { formatWhenShort, genresLine } from "@/lib/event-format";
import { exploreHref } from "@/lib/filters";
import { formatEventPrice } from "@/lib/money";
import { eventPath } from "@/lib/site";
import type { DanceEvent } from "@/lib/types";
import { DemoBadge } from "./demo-badge";
import { EventArt } from "./event-art";
import { OfferTag } from "./offer-tag";
import { EventPlace } from "./event-place";

/** Grade editorial de eventos: arte em destaque, metadados em caixa alta e título grande. */
export function EventList({
  events,
  mapHref = (e) => exploreHref({ evento: e.slug }),
  headingLevel = "h2",
}: {
  events: DanceEvent[];
  /** Destino do link "Ver no mapa" de cada evento. */
  mapHref?: (e: DanceEvent) => string;
  /** Nível do título de cada card (h3 quando a lista está sob um título de seção). */
  headingLevel?: "h2" | "h3";
}) {
  const Title = headingLevel;
  return (
    <ul className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 xl:grid-cols-3">
      {events.map((e) => (
        <li key={e.id} className="flex flex-col gap-2">
          <Link href={eventPath(e.slug)} className="group flex flex-col gap-2" tabIndex={-1} aria-hidden="true">
            <EventArt event={e} size="card" />
          </Link>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium uppercase tracking-wider text-black">
            <span>{formatWhenShort(e)}</span>
            {genresLine(e) && <span>{genresLine(e)}</span>}
            {e.is_demo && <DemoBadge />}
          </div>
          <Title className="text-2xl font-bold uppercase leading-[0.95] tracking-tight">
            <Link href={eventPath(e.slug)} className="hover:underline">
              {e.title}
            </Link>
          </Title>
          <EventPlace event={e} />
          {/* mt-auto: a régua de baixo fica na mesma linha em todos os cards da fileira (o mais alto define). */}
          <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-dotted border-black pt-2 text-sm">
            <div className="flex flex-col gap-1">
              {formatEventPrice(e) && <span>{formatEventPrice(e)}</span>}
              {e.offers.map((o) => (
                <OfferTag key={o.id} offer={o} />
              ))}
            </div>
            <Link href={mapHref(e)} scroll={false} className="underline underline-offset-4 hover:no-underline">
              {copy.explore.showOnMap}
            </Link>
          </div>
        </li>
      ))}
    </ul>
  );
}
