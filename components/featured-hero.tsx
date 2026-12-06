import Link from "next/link";
import { OrganizerLine } from "./organizer-seal";
import { copy } from "@/lib/copy";
import { dateStamp, genresLine } from "@/lib/event-format";
import { formatEventPrice } from "@/lib/money";
import { eventPath } from "@/lib/site";
import type { DanceEvent } from "@/lib/types";
import { DemoBadge } from "./demo-badge";
import { HighlightTag } from "./highlight-tag";
import { EventArt } from "./event-art";
import { CarouselPixels } from "./carousel-pixels";
import { EventPlace } from "./event-place";

/** Data em dois níveis sobre o verde: dia grande em sálvia, complemento pequeno. */
function Meta({ e, big = false }: { e: DanceEvent; big?: boolean }) {
  const { day, detail } = dateStamp(e);
  return (
    <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sage">
      <span
        className={`${big ? "text-5xl" : "text-3xl"} uppercase leading-[0.85] tracking-tight`}
      >
        {day}
      </span>
      <span className="text-xs font-medium uppercase tracking-wider">
        {detail}
      </span>
      {genresLine(e) && (
        <span className="text-xs font-medium uppercase tracking-wider">
          {genresLine(e)}
        </span>
      )}
    </p>
  );
}

function Actions({ e }: { e: DanceEvent }) {
  return (
    <div className="flex flex-wrap gap-2 pt-1">
      <Link
        href={eventPath(e.slug)}
        className="group bg-white px-4 py-2 text-sm text-black hover:bg-sage"
      >
        {copy.home.seeEvent}{" "}
        <span
          aria-hidden="true"
          className="inline-block transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none"
        >
          →
        </span>
      </Link>
      {e.ticket_url && (
        <a
          href={`/r/evento/${e.id}`}
          rel="nofollow"
          className="group border border-white px-4 py-2 text-sm text-white hover:bg-white hover:text-black"
        >
          {copy.home.buy}{" "}
          <span
            aria-hidden="true"
            className="inline-block transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none"
          >
            ↗
          </span>
        </a>
      )}
    </div>
  );
}

/**
 * Topo da página inicial: 4 eventos em destaque sobre o verde da marca.
 * Desktop: o primeiro grande (flyer + informações ao lado) e três menores na coluna da direita.
 * Celular: carrossel com deslize lateral, um destaque por vez.
 */
export function FeaturedHero({ events }: { events: DanceEvent[] }) {
  if (events.length === 0) return null;
  const [main, ...others] = events;
  return (
    <section aria-labelledby="destaques" className="bg-green text-white">
      <div className="px-4 pb-6 pt-5 md:px-6 lg:pb-8">
        <h2
          id="destaques"
          className="mb-5 text-2xl font-bold uppercase leading-none tracking-tight text-sage md:text-3xl"
        >
          {copy.home.featured}
        </h2>

        {/* Celular e tablet: carrossel */}
        <ul
          id="destaques-carrossel"
          className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 md:-mx-6 md:scroll-px-6 md:px-6 lg:hidden"
        >
          {events.map((e, i) => (
            <li
              key={e.id}
              className="relative w-[82%] shrink-0 snap-start sm:w-[45%]"
            >
              <Link href={eventPath(e.slug)} tabIndex={-1} aria-hidden="true" className="relative block">
                <EventArt event={e} size="card" bare />
                <HighlightTag e={e} onGreen />
              </Link>
              <div className="flex flex-col gap-1.5 pt-3">
                <Meta e={e} />
                <h3 className="text-2xl font-bold uppercase leading-[0.95] tracking-tight">
                  <Link href={eventPath(e.slug)} className="hover:underline">
                    {e.title}
                  </Link>
                </h3>
                <EventPlace event={e} tone="dark" />
                  <OrganizerLine organizers={e.organizers} venue={e.venue.name} tone="light" />
                {e.is_demo && <DemoBadge className="self-start bg-white" />}
                <span className="sr-only">{`${i + 1} de ${events.length}`}</span>
              </div>
            </li>
          ))}
        </ul>

        <CarouselPixels
          targetId="destaques-carrossel"
          labels={events.map((_, i) => `${i + 1} de ${events.length}`)}
        />

        {/* Desktop: destaque principal + dois menores */}
        <div className="hidden gap-6 lg:grid lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <article className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-6">
            <Link href={eventPath(main.slug)} tabIndex={-1} aria-hidden="true" className="relative block">
              <EventArt event={main} size="card" priority bare />
              <HighlightTag e={main} onGreen />
            </Link>
            <div className="flex flex-col justify-end gap-3">
              <Meta e={main} big />
              <h3 className="text-5xl font-bold uppercase leading-[0.9] tracking-tight">
                <Link href={eventPath(main.slug)} className="hover:underline">
                  {main.title}
                </Link>
              </h3>
              <EventPlace event={main} tone="dark" size="lg" />
              <OrganizerLine organizers={main.organizers} venue={main.venue.name} tone="light" />
              {formatEventPrice(main) && (
                <p className="text-base">{formatEventPrice(main)}</p>
              )}
              {main.is_demo && <DemoBadge className="self-start bg-white" />}
              <Actions e={main} />
            </div>
          </article>
          <div className="flex flex-col justify-between gap-4">
            {others.map((e) => (
              <article
                key={e.id}
                className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-4 border-t border-dotted border-white/50 pt-4 first:border-t-0 first:pt-0 xl:grid-cols-[7.5rem_minmax(0,1fr)]"
              >
                <Link href={eventPath(e.slug)} tabIndex={-1} aria-hidden="true" className="block self-start">
                  <EventArt event={e} size="card" bare />
                </Link>
                <div className="flex flex-col justify-start gap-1.5">
                  <Meta e={e} />
                  <h3 className="text-xl font-bold uppercase leading-[0.95] tracking-tight xl:text-2xl">
                    <Link href={eventPath(e.slug)} className="hover:underline">
                      {e.title}
                    </Link>
                  </h3>
                  <EventPlace event={e} tone="dark" />
                  <OrganizerLine organizers={e.organizers} venue={e.venue.name} tone="light" />
                  <HighlightTag e={e} onGreen inline className="mt-auto" />
                  {e.is_demo && <DemoBadge className="self-start bg-white" />}
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
