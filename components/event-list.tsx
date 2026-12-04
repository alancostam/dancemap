import Link from "next/link";
import { OrganizerLine } from "./organizer-seal";
import { ViewTransition } from "react";
import { copy } from "@/lib/copy";
import { dateStamp, genresLine } from "@/lib/event-format";
import { formatEventPrice } from "@/lib/money";
import { eventPath } from "@/lib/site";
import type { DanceEvent } from "@/lib/types";
import { DemoBadge } from "./demo-badge";
import { HighlightTag } from "./highlight-tag";
import { EventArt } from "./event-art";
import { OfferTag } from "./offer-tag";
import { EventPlace } from "./event-place";

/** Grade editorial de eventos: arte em destaque, metadados em caixa alta e título grande. */
export function EventList({
  events,
  headingLevel = "h2",
  morph = false,
}: {
  events: DanceEvent[];
  /** Nível do título de cada card (h3 quando a lista está sob um título de seção). */
  headingLevel?: "h2" | "h3";
  /**
   * Liga a transição do flyer para a página do evento. Só numa lista por página:
   * o nome da transição precisa ser único na tela.
   */
  morph?: boolean;
}) {
  const Title = headingLevel;
  return (
    <ul className="grid grid-cols-1 gap-x-6 gap-y-14 sm:grid-cols-2 md:gap-x-8 md:gap-y-16 xl:grid-cols-3">
      {events.map((e, i) => (
        <li
          key={e.id}
          className="group/card flex flex-col"
          style={{ ["--i" as string]: i }}
        >
          <Link
            href={eventPath(e.slug)}
            className="group flex flex-col"
            tabIndex={-1}
            aria-hidden="true"
          >
            {morph ? (
              <ViewTransition
                name={`flyer-${e.slug}`}
                share="flyer"
                default="none"
              >
                <div>
                  <EventArt event={e} size="card" />
                </div>
              </ViewTransition>
            ) : (
              <EventArt event={e} size="card" />
            )}
          </Link>
          {/* Data como âncora: dia grande em verde, complemento pequeno (alinhada na fileira, artes 3:4). */}
          <DateLine e={e} />
          {e.highlight && (
            <div className="pt-5">
              <HighlightTag e={e} />
            </div>
          )}
          <Title
            className={`${e.highlight ? "pt-2" : "pt-4"} text-2xl font-bold uppercase leading-[0.95] tracking-tight`}
          >
            <Link href={eventPath(e.slug)} className="hover:underline">
              {e.title}
            </Link>
          </Title>
          {e.lineup.length > 0 && (
            <p className="pt-2 text-sm font-bold uppercase leading-snug tracking-wide text-sage">
              {e.lineup.slice(0, 3).join(", ")}
              {e.lineup.length > 3 &&
                ` ${copy.event.lineupMore(e.lineup.length - 3)}`}
            </p>
          )}
          <div className="pt-2.5">
            <EventPlace event={e} />
          </div>
          <OrganizerLine organizers={e.organizers} venue={e.venue.name} className="pt-2" />
          {(formatEventPrice(e) || e.offers.length > 0) && (
            <div className="mt-auto flex flex-col gap-1 pt-3 text-sm">
              {formatEventPrice(e) && <span>{formatEventPrice(e)}</span>}
              {e.offers.map((o) => (
                <OfferTag key={o.id} offer={o} />
              ))}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

/** "04 DEZ" grande em verde + "sex · 22h" pequeno, sobre uma régua pontilhada. */
function DateLine({ e }: { e: DanceEvent }) {
  const { day, detail } = dateStamp(e);
  const genres = genresLine(e);
  return (
    <div className="relative flex items-end justify-between gap-3 border-b border-dotted border-black pb-3 pt-6">
      {/* Hover (desktop): a régua pontilhada vira linha cheia, da esquerda para a direita. */}
      <span
        aria-hidden="true"
        className="absolute -bottom-px left-0 h-px w-full origin-left scale-x-0 bg-black transition-transform duration-300 ease-out group-hover/card:scale-x-100 motion-reduce:transition-none"
      />
      {/* Datas longas (ex.: "27 DEZ–04 JAN") descem um tamanho para caber na largura do card. */}
      <p
        className={`whitespace-nowrap ${day.length > 10 ? "text-4xl" : "text-5xl"} uppercase leading-[0.8] tracking-tight text-green`}
      >
        {day}
      </p>
      <p className="flex flex-wrap items-center justify-end gap-x-2 gap-y-1 text-right text-xs uppercase tracking-wider">
        <span>{detail}</span>
        {genres && <span className="text-black/60">{genres}</span>}
        {e.is_demo && <DemoBadge />}
      </p>
    </div>
  );
}
