import Link from "next/link";
import { copy } from "@/lib/copy";
import { formatWhenShort, genresLine, placeLine } from "@/lib/event-format";
import { exploreHref } from "@/lib/filters";
import { formatEventPrice } from "@/lib/money";
import { eventPath } from "@/lib/site";
import type { DanceEvent } from "@/lib/types";
import { DemoBadge } from "./demo-badge";
import { EventArt } from "./event-art";
import { OfferTag } from "./offer-tag";
import { RegionGlyph } from "./region-glyph";

/** Grade editorial de eventos: arte em destaque, metadados em caixa alta e título grande. */
export function EventList({
  events,
  mapHref = (e) => exploreHref({ view: "mapa", evento: e.slug }),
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
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] uppercase tracking-wider text-black/60">
            <span>{formatWhenShort(e)}</span>
            {genresLine(e) && <span>{genresLine(e)}</span>}
            {e.is_demo && <DemoBadge />}
          </div>
          <Title className="text-2xl font-bold uppercase leading-[0.95] tracking-tight">
            <Link href={eventPath(e.slug)} className="hover:underline">
              {e.title}
            </Link>
          </Title>
          <p className="flex items-center gap-2 text-base">
            <RegionGlyph uf={e.city.uf} className="h-4 w-4 shrink-0 text-green" />
            <span>{placeLine(e)}</span>
          </p>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-dotted border-black pt-2 text-sm">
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
