import Link from "next/link";
import { copy } from "@/lib/copy";
import { formatWhenLong, genresLine } from "@/lib/event-format";
import { formatEventPrice } from "@/lib/money";
import { eventPath } from "@/lib/site";
import type { DanceEvent } from "@/lib/types";
import { DemoBadge } from "./demo-badge";
import { EventArt } from "./event-art";
import { OfferTag } from "./offer-tag";

/** Prévia exibida sobre o mapa ao clicar num marcador. */
export function EventPreview({
  events,
  index,
  onIndexChange,
  onClose,
}: {
  events: DanceEvent[];
  index: number;
  onIndexChange: (i: number) => void;
  onClose: () => void;
}) {
  const e = events[index];
  if (!e) return null;
  const many = events.length > 1;

  return (
    <section
      aria-label={e.title}
      className="pointer-events-auto max-h-full overflow-y-auto border border-ink bg-paper shadow-[0_8px_30px_rgba(20,20,20,0.18)]"
    >
      <div className="flex items-center justify-between border-b border-line px-3 py-2">
        {many ? (
          <div className="flex items-center gap-1 font-mono text-xs">
            <button
              type="button"
              className="px-1.5 py-0.5 hover:bg-line/60 disabled:opacity-30"
              onClick={() => onIndexChange(index - 1)}
              disabled={index === 0}
              aria-label="Evento anterior"
            >
              ←
            </button>
            <span>
              {index + 1} de {events.length} neste local
            </span>
            <button
              type="button"
              className="px-1.5 py-0.5 hover:bg-line/60 disabled:opacity-30"
              onClick={() => onIndexChange(index + 1)}
              disabled={index === events.length - 1}
              aria-label="Próximo evento"
            >
              →
            </button>
          </div>
        ) : (
          <span className="font-mono text-xs uppercase tracking-wider text-muted">
            {e.city.name} · {e.city.uf}
          </span>
        )}
        <button
          type="button"
          onClick={onClose}
          className="-mr-1 flex h-8 w-8 items-center justify-center text-xl leading-none hover:bg-line/60"
          aria-label={copy.event.close}
        >
          ×
        </button>
      </div>

      <div className="flex gap-3 p-3">
        <EventArt event={e} />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          {e.is_demo && <DemoBadge className="self-start" />}
          <h2 className="text-lg font-semibold leading-tight tracking-tight">
            {e.title}
          </h2>
          <p className="text-sm text-muted">{formatWhenLong(e)}</p>
          {genresLine(e) && (
            <p className="font-mono text-[11px] uppercase tracking-wider text-muted">
              {genresLine(e)}
            </p>
          )}
        </div>
      </div>

      <div className="border-t border-line px-3 py-3">
        <p className="text-sm leading-relaxed">{e.description}</p>
        {e.description_ai && (
          <p className="pt-1.5 text-xs text-muted">{copy.event.aiSummary}</p>
        )}
      </div>

      <dl className="grid gap-2 border-t border-line px-3 py-3 text-sm">
        <div>
          <dt className="sr-only">{copy.event.venue}</dt>
          <dd>
            {e.venue.name && <span className="block font-medium">{e.venue.name}</span>}
            {e.venue.address && (
              <span className="block text-muted">{e.venue.address}</span>
            )}
            {e.venue.geo_precision === "approximate" && (
              <span className="block text-xs text-muted">
                {copy.event.approximateLocation}
              </span>
            )}
          </dd>
        </div>
        {e.lineup.length > 0 && (
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-wider text-muted">
              {copy.event.lineup}
            </dt>
            <dd>{e.lineup.join(", ")}</dd>
          </div>
        )}
        <div>
          <dt className="font-mono text-[11px] uppercase tracking-wider text-muted">
            {copy.event.organizer}
          </dt>
          <dd>{e.organizer.name}</dd>
        </div>
      </dl>

      <div className="flex flex-col gap-1 border-t border-line px-3 py-3">
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-base font-semibold">{formatEventPrice(e)}</p>
          <Link
            href={eventPath(e.slug)}
            className="shrink-0 rounded-full bg-ink px-3 py-1.5 text-sm font-medium text-paper hover:opacity-90"
          >
            {copy.event.open} →
          </Link>
        </div>
        {e.price_note && <p className="text-sm">{e.price_note}</p>}
        {e.offers.map((o) => (
          <OfferTag key={o.id} offer={o} />
        ))}
        {!e.ticket_url && e.is_demo && (
          <p className="pt-1 text-xs text-muted">{copy.event.noTickets}</p>
        )}
        {!e.ticket_url && !e.is_demo && e.ticket_platform && (
          <p className="pt-1 text-sm">{copy.event.ticketPlatform(e.ticket_platform)}</p>
        )}
        {e.source && (
          <p className="pt-1 text-xs text-muted">
            {copy.event.source}: {e.source}
          </p>
        )}
      </div>
    </section>
  );
}
