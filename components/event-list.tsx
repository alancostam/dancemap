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

/**
 * Lista de eventos: flyer (4:5, inteiro) à esquerda e informações resumidas à
 * direita. Uma coluna no celular, duas no desktop largo.
 */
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
    <ul className="grid grid-cols-1 gap-x-8 gap-y-6 xl:grid-cols-2">
      {events.map((e) => (
        <li key={e.id} className="grid grid-cols-[8.5rem_minmax(0,1fr)] gap-4 sm:grid-cols-[11rem_minmax(0,1fr)] md:gap-5">
          <Link href={eventPath(e.slug)} tabIndex={-1} aria-hidden="true" className="self-start">
            <EventArt event={e} size="card" />
          </Link>
          <div className="flex min-w-0 flex-col gap-2">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] uppercase tracking-wider text-black/60">
              <span>{formatWhenShort(e)}</span>
              {genresLine(e) && <span>{genresLine(e)}</span>}
              {e.is_demo && <DemoBadge />}
            </div>
            <Title className="text-xl font-bold uppercase leading-[0.95] tracking-tight sm:text-2xl">
              <Link href={eventPath(e.slug)} className="hover:underline">
                {e.title}
              </Link>
            </Title>
            <p className="flex items-start gap-2 text-sm sm:text-base">
              <RegionGlyph uf={e.city.uf} className="mt-0.5 h-4 w-4 shrink-0 text-green" />
              <span>{placeLine(e)}</span>
            </p>
            <div className="mt-auto flex flex-col gap-1 border-t border-dotted border-black pt-2 text-sm">
              {formatEventPrice(e) && <span>{formatEventPrice(e)}</span>}
              {e.offers.map((o) => (
                <OfferTag key={o.id} offer={o} />
              ))}
              <Link href={mapHref(e)} className="self-start underline underline-offset-4 hover:no-underline">
                {copy.explore.showOnMap}
              </Link>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
