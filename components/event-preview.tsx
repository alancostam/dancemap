import Link from "next/link";
import { copy } from "@/lib/copy";
import { cityLine, dateStamp, genresLine } from "@/lib/event-format";
import { formatEventPrice } from "@/lib/money";
import { eventPath, organizerPath } from "@/lib/site";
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
  const stamp = dateStamp(e);

  return (
    <section
      aria-label={e.title}
      className="bg-white"
    >
      <div className="flex items-center justify-between border-b border-dotted border-black px-3 py-2">
        {many ? (
          <div className="flex items-center gap-1 text-xs">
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
          <span aria-hidden="true" />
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
          {/* Data no padrão dos cards: dia grande em verde, dia da semana e hora pequenos ao lado. */}
          <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="whitespace-nowrap text-3xl uppercase leading-[0.85] tracking-tight text-green">
              {stamp.day}
            </span>
            <span className="text-[11px] uppercase tracking-wider">{stamp.detail}</span>
          </p>
          <h2 className="pt-1 text-xl font-bold uppercase leading-[0.95] tracking-tight">
            {e.title}
          </h2>
          <p className="text-sm font-bold uppercase tracking-tight">{cityLine(e)}</p>
          {e.venue.name && <p className="text-sm text-black/60 md:hidden">{e.venue.name}</p>}
          {genresLine(e) && (
            <p className="text-[11px] uppercase tracking-wider text-muted">
              {genresLine(e)}
            </p>
          )}
        </div>
      </div>

      <div className="hidden border-t border-dotted border-black px-3 py-3 md:block">
        <p className="text-sm leading-relaxed">{e.description}</p>
        {e.description_ai && (
          <p className="pt-1.5 text-xs text-muted">{copy.event.aiSummary}</p>
        )}
      </div>

      <dl className="hidden gap-2 border-t border-dotted border-black px-3 py-3 text-sm md:grid">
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
            <dt className="text-[11px] uppercase tracking-wider text-muted">
              {copy.event.lineup}
            </dt>
            <dd>{e.lineup.join(", ")}</dd>
          </div>
        )}
        <div>
          <dt className="text-[11px] uppercase tracking-wider text-muted">
            {copy.event.organizer}
          </dt>
          <dd>
            {e.organizers.map((o, i) => (
              <span key={o.slug}>
                {i > 0 && " e "}
                <Link href={organizerPath(o.slug)} className="underline underline-offset-4 hover:no-underline">
                  {o.name}
                </Link>
              </span>
            ))}
          </dd>
        </div>
      </dl>

      <div className="flex flex-col gap-1 border-t border-dotted border-black px-3 py-3">
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-base font-semibold">{formatEventPrice(e)}</p>
          <Link
            href={eventPath(e.slug)}
            className="shrink-0 bg-black px-4 py-1.5 text-sm text-white hover:bg-green"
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
          <p className="hidden pt-1 text-xs text-muted md:block">
            {copy.event.source}: {e.source}
          </p>
        )}
      </div>
    </section>
  );
}
