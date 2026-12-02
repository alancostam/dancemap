import type { Metadata } from "next";
import { Rule } from "@/components/brand-graphics";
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
import { SignupCta } from "@/components/signup-cta";
import { Meta } from "@/components/section-heading";
import { RegionGlyph } from "@/components/region-glyph";
import { WhatsAppShare } from "@/components/whatsapp-share";
import { copy } from "@/lib/copy";
import { FEATURES } from "@/lib/features";
import { getEventBySlug, getEventSlugs } from "@/lib/data";
import { formatShortDate } from "@/lib/dates";
import { formatWhenLong, placeLine } from "@/lib/event-format";
import { exploreHref } from "@/lib/filters";
import { formatEventPrice } from "@/lib/money";
import { cityPath, eventPath, genrePath, organizerPath } from "@/lib/site";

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

/** Linha de informação: rótulo em caixa alta à esquerda, conteúdo à direita. */
function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 border-t border-dotted border-black py-3 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-4">
      <dt className="text-[11px] uppercase tracking-wider text-black/60 sm:pt-1">{label}</dt>
      <dd className="min-w-0">{children}</dd>
    </div>
  );
}

export default async function EventPage(props: PageProps<"/evento/[slug]">) {
  const { slug } = await props.params;
  const e = await getEventBySlug(slug);
  if (!e) notFound();

  const approximate = e.venue.geo_precision === "approximate";
  const price = formatEventPrice(e);

  return (
    <main className="w-full px-4 pb-16 pt-4 md:px-6">
      <EventJsonLd event={e} />
      <Link href="/" className="text-sm hover:underline">
        ← {copy.event.back}
      </Link>

      <article className="mt-4 flex flex-col gap-8">
        <header className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-8">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              {FEATURES.GENRES && e.genres.length > 0 && (
                <Meta>
                  {e.genres.map((g, i) => (
                    <span key={g.slug}>
                      {i > 0 && " / "}
                      <Link href={genrePath(g.slug)} className="hover:text-black hover:underline">
                        {g.name}
                      </Link>
                    </span>
                  ))}
                </Meta>
              )}
              {e.is_demo && <DemoBadge />}
              <Suspense fallback={null}>
                <EventStatus startsAt={e.starts_at} endsAt={e.ends_at} timeTbd={e.time_tbd} />
              </Suspense>
            </div>
            <h1 className="text-[clamp(2rem,9vw,4.5rem)] font-bold uppercase leading-[0.9] tracking-tight">
              {e.title}
            </h1>
          </div>
          <div className="text-xl leading-snug lg:pt-8">
            <p>{formatWhenLong(e)}</p>
            <p className="flex items-start gap-2">
              {/* Ícone do estado: pequeno, verde, sem texto. */}
              <RegionGlyph uf={e.city.uf} className="mt-1 h-5 w-5 shrink-0 text-green" />
              <span>
                {e.venue.name && `${e.venue.name}, `}
                <Link href={cityPath(e.city.slug)} className="underline-offset-4 hover:underline">
                  {e.city.name}, {e.city.uf}
                </Link>
              </span>
            </p>
          </div>
        </header>
      <Rule />

        <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-10">
          <div className="flex flex-col gap-3">
            <EventArt event={e} size="lg" priority />
          </div>

          <div className="flex min-w-0 flex-col gap-6">
            <section aria-label={copy.event.tickets} className="flex flex-col gap-2">
              {price && <p className="text-3xl font-bold uppercase leading-none">{price}</p>}
              {e.price_note && <p className="text-base">{e.price_note}</p>}
              {e.offers.map((o) => (
                <div key={o.id} className="flex flex-wrap items-center justify-between gap-2">
                  <OfferTag offer={o} />
                  {(o.url || e.ticket_url) && (
                    <a
                      href={`/r/${o.id}`}
                      rel="nofollow"
                      className="text-sm underline decoration-offer decoration-2 underline-offset-4"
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
                  className="mt-1 flex items-center justify-center bg-black px-5 py-3 text-xl text-white hover:bg-green"
                >
                  {copy.event.buy} ↗
                </a>
              ) : e.is_demo ? (
                <p className="text-sm text-black/60">{copy.event.noTickets}</p>
              ) : (
                e.ticket_platform && <p className="text-base">{copy.event.ticketPlatform(e.ticket_platform)}</p>
              )}
              {e.min_age && <p className="text-sm text-black/60">{copy.event.minAge(e.min_age)}</p>}
              <WhatsAppShare event={e} />
            </section>

            <section className="flex flex-col gap-2">
              <p className="text-xl leading-snug">{e.description}</p>
              {e.description_ai && <p className="text-xs text-black/60">{copy.event.aiSummary}</p>}
            </section>

            <dl className="border-b border-dotted border-black">
              <Row label={copy.event.when}>
                <p className="text-lg">{formatWhenLong(e)}</p>
                {e.schedule_note && <p className="text-base text-black/60">{e.schedule_note}</p>}
              </Row>
              {e.lineup.length > 0 && (
                <Row label={copy.event.lineup}>
                  <ul className="text-2xl font-bold uppercase leading-[1.05] tracking-tight">
                    {e.lineup.map((a) => (
                      <li key={a}>{a}</li>
                    ))}
                  </ul>
                </Row>
              )}
              <Row label={copy.event.location}>
                <p className="text-lg">
                  {e.venue.name && <span className="block">{e.venue.name}</span>}
                  <span className="block text-black/60">
                    {e.venue.address ? `${e.venue.address} · ` : ""}
                    <Link href={cityPath(e.city.slug)} className="hover:text-black hover:underline">
                      {e.city.name}, {e.city.uf}
                    </Link>
                  </span>
                </p>
                <div className="relative mt-3 h-56 overflow-hidden">
                  <MiniMap lat={e.venue.lat} lng={e.venue.lng} approximate={approximate} />
                </div>
                <p className="mt-2 flex flex-wrap justify-between gap-2 text-xs text-black/60">
                  <span>{approximate ? copy.event.approximateLocation : null}</span>
                  <Link
                    href={exploreHref({ evento: e.slug })}
                    className="text-black underline underline-offset-4"
                  >
                    {copy.event.openInMap}
                  </Link>
                </p>
              </Row>
              <Row label={copy.event.organizer}>
                <ul className="flex flex-col gap-2">
                  {e.organizers.map((o) => (
                    <li key={o.slug} className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                      <Link href={organizerPath(o.slug)} className="text-lg underline underline-offset-4 hover:no-underline">
                        {o.name}
                      </Link>
                      {o.links?.map((l) => (
                        <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="text-sm text-black/60 hover:text-black hover:underline">
                          {l.label} ↗
                        </a>
                      ))}
                    </li>
                  ))}
                </ul>
              </Row>
            </dl>

            {e.source && (
              <p className="text-xs text-black/60">
                {copy.event.source}: {e.source}
              </p>
            )}
          </div>
        </div>

        <SignupCta />

        <Suspense fallback={null}>
          <RelatedEvents event={e} />
        </Suspense>
      </article>
    </main>
  );
}
