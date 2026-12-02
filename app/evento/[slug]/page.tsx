import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DemoBadge } from "@/components/demo-badge";
import { EventArt } from "@/components/event-art";
import { EventJsonLd } from "@/components/event-json-ld";
import { EventStatus } from "@/components/event-status";
import { MiniMap } from "@/components/mini-map";
import { OfferTag } from "@/components/offer-tag";
import { RelatedEvents } from "@/components/related-events";
import { WhatsAppShare } from "@/components/whatsapp-share";
import { copy } from "@/lib/copy";
import { getEventBySlug, getEventSlugs } from "@/lib/data";
import { formatShortDate } from "@/lib/dates";
import { formatWhenLong, placeLine } from "@/lib/event-format";
import { exploreHref } from "@/lib/filters";
import { formatEventPrice } from "@/lib/money";
import { cityPath, eventPath, genrePath } from "@/lib/site";

export async function generateStaticParams() {
  return (await getEventSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata(
  props: PageProps<"/evento/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const e = await getEventBySlug(slug);
  if (!e) return { title: copy.event.notFound };
  const summary = `${formatShortDate(e.starts_at)} · ${placeLine(e)}`;
  const description = `${summary}. ${e.description}`.slice(0, 200);
  return {
    title: e.title,
    description,
    alternates: { canonical: eventPath(e.slug) },
    // Registros fictícios nunca devem ser indexados.
    robots: e.is_demo ? { index: false, follow: false } : undefined,
    openGraph: {
      title: e.title,
      description: summary,
      url: eventPath(e.slug),
      type: "website",
      locale: "pt_BR",
    },
  };
}

const label = "font-mono text-xs uppercase tracking-wider text-muted";

export default async function EventPage(props: PageProps<"/evento/[slug]">) {
  const { slug } = await props.params;
  const e = await getEventBySlug(slug);
  if (!e) notFound();

  const approximate = e.venue.geo_precision === "approximate";

  return (
    <main className="mx-auto w-full max-w-5xl px-4 pb-12 pt-4 md:px-6 md:pt-6">
      <EventJsonLd event={e} />
      <Link href="/" className="text-sm underline underline-offset-4 hover:no-underline">
        ← {copy.event.back}
      </Link>

      <article className="mt-4 grid gap-6 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-10">
        <div className="flex flex-col gap-4">
          <EventArt event={e} size="lg" priority />

          <section className="flex flex-col gap-2 border border-ink p-4" aria-label={copy.event.tickets}>
            {formatEventPrice(e) && <p className="text-xl font-semibold">{formatEventPrice(e)}</p>}
            {e.price_note && <p className="text-sm">{e.price_note}</p>}
            {e.min_age && <p className="text-sm text-muted">{copy.event.minAge(e.min_age)}</p>}
            {e.offers.map((o) => (
              <div key={o.id} className="flex flex-wrap items-baseline justify-between gap-2">
                <OfferTag offer={o} />
                {(o.url || e.ticket_url) && (
                  <a
                    href={`/r/${o.id}`}
                    rel="nofollow"
                    className="text-xs font-medium underline decoration-offer decoration-2 underline-offset-4"
                  >
                    {copy.event.buyOffer}
                  </a>
                )}
              </div>
            ))}
            {e.ticket_url ? (
              <a
                href={`/r/evento/${e.id}`}
                rel="nofollow"
                className="mt-1 inline-flex items-center justify-center rounded-full bg-ink px-4 py-2.5 text-sm font-medium text-paper hover:opacity-90"
              >
                {copy.event.buy} ↗
              </a>
            ) : e.is_demo ? (
              <p className="text-sm text-muted">{copy.event.noTickets}</p>
            ) : (
              e.ticket_platform && (
                <p className="text-sm">{copy.event.ticketPlatform(e.ticket_platform)}</p>
              )
            )}
            <WhatsAppShare event={e} />
          </section>
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <header className="flex flex-col gap-2">
            <div className="flex flex-wrap gap-1.5">
              {e.is_demo && <DemoBadge />}
              <Suspense fallback={null}>
                <EventStatus startsAt={e.starts_at} endsAt={e.ends_at} timeTbd={e.time_tbd} />
              </Suspense>
            </div>
            {e.genres.length > 0 && (
              <p className={label}>
                {e.genres.map((g, i) => (
                  <span key={g.slug}>
                    {i > 0 && " / "}
                    <Link href={genrePath(g.slug)} className="hover:text-ink hover:underline">
                      {g.name}
                    </Link>
                  </span>
                ))}
              </p>
            )}
            <h1 className="text-3xl font-semibold leading-tight tracking-tight md:text-5xl">
              {e.title}
            </h1>
            <p className="text-base">{formatWhenLong(e)}</p>
            {e.schedule_note && <p className="text-sm text-muted">{e.schedule_note}</p>}
            <p className="text-base text-muted">
              {e.venue.name && `${e.venue.name} · `}
              <Link href={cityPath(e.city.slug)} className="underline-offset-4 hover:text-ink hover:underline">
                {e.city.name}, {e.city.uf}
              </Link>
            </p>
          </header>

          <section className="flex flex-col gap-2">
            <h2 className={label}>{copy.event.about}</h2>
            <p className="max-w-prose leading-relaxed">{e.description}</p>
            {e.description_ai && (
              <p className="text-xs text-muted">{copy.event.aiSummary}</p>
            )}
          </section>

          {e.lineup.length > 0 && (
            <section className="flex flex-col gap-2">
              <h2 className={label}>{copy.event.lineup}</h2>
              <ul className="text-lg font-medium leading-snug">
                {e.lineup.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </section>
          )}

          <section className="flex flex-col gap-2">
            <h2 className={label}>{copy.event.location}</h2>
            <p>
              {e.venue.name && <span className="block font-medium">{e.venue.name}</span>}
              <span className="block text-muted">
                {e.venue.address ? `${e.venue.address} · ` : ""}
                {e.city.name}, {e.city.uf}
              </span>
            </p>
            <div className="relative h-52 overflow-hidden border border-line">
              <MiniMap lat={e.venue.lat} lng={e.venue.lng} approximate={approximate} />
            </div>
            <p className="flex flex-wrap justify-between gap-2 text-xs text-muted">
              <span>{approximate ? copy.event.approximateLocation : null}</span>
              <Link
                href={exploreHref({ view: "mapa", evento: e.slug })}
                className="text-ink underline underline-offset-4"
              >
                {copy.event.openInMap}
              </Link>
            </p>
          </section>

          <section className="flex flex-col gap-2">
            <h2 className={label}>{copy.event.organizer}</h2>
            <p>{e.organizer.name}</p>
            {e.organizer.links && e.organizer.links.length > 0 && (
              <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm" aria-label={copy.event.officialLinks}>
                {e.organizer.links.map((l) => (
                  <li key={l.url}>
                    <a
                      href={l.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline underline-offset-4"
                    >
                      {l.label} ↗
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {e.source && (
            <p className="text-xs text-muted">
              {copy.event.source}: {e.source}
            </p>
          )}

          <Suspense fallback={null}>
            <RelatedEvents event={e} />
          </Suspense>
        </div>
      </article>
    </main>
  );
}
