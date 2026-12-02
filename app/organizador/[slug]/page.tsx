import type { Metadata } from "next";
import { PixelLoader, Rule } from "@/components/brand-graphics";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EventDayList } from "@/components/event-day-list";
import { RegionGlyph } from "@/components/region-glyph";
import { Meta, SectionHeading } from "@/components/section-heading";
import { copy } from "@/lib/copy";
import { getOrganizerBySlug, getOrganizerEvents, getOrganizers, MIN_INDEXABLE_EVENTS } from "@/lib/data";
import { cityLine, formatWhenShort } from "@/lib/event-format";
import { noindex } from "@/lib/indexing";
import { eventPath, organizerPath } from "@/lib/site";
import type { DanceEvent } from "@/lib/types";

export async function generateStaticParams() {
  return (await getOrganizers()).map((o) => ({ slug: o.slug }));
}

export async function generateMetadata(props: PageProps<"/organizador/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const org = await getOrganizerBySlug(slug);
  if (!org) return { title: copy.notFound.title, robots: noindex };
  await connection();
  const { upcoming } = await getOrganizerEvents(slug);
  const indexable = upcoming.filter((e) => !e.is_demo).length >= MIN_INDEXABLE_EVENTS;
  return {
    title: copy.organizer.title(org.name),
    description: copy.organizer.description(org.name),
    alternates: { canonical: organizerPath(org.slug) },
    robots: indexable ? undefined : noindex,
    openGraph: {
      title: copy.organizer.title(org.name),
      description: copy.organizer.description(org.name),
      url: organizerPath(org.slug),
      type: "website",
      locale: "pt_BR",
    },
  };
}

/** UF mais frequente entre os eventos do produtor (para o grafismo). */
function mainUf(events: DanceEvent[]): string {
  const count = new Map<string, number>();
  for (const e of events) count.set(e.city.uf, (count.get(e.city.uf) ?? 0) + 1);
  return [...count.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "BR";
}

export default async function OrganizerPage(props: PageProps<"/organizador/[slug]">) {
  const { slug } = await props.params;
  const org = await getOrganizerBySlug(slug);
  if (!org) notFound();

  return (
    <main className="flex w-full flex-col gap-8 px-4 pb-16 pt-4 md:px-6">
      <Suspense fallback={<PixelLoader label={copy.explore.loading} className="py-16" />}>
        <OrganizerBody slug={slug} name={org.name} links={org.links ?? []} />
      </Suspense>
    </main>
  );
}

async function OrganizerBody({
  slug,
  name,
  links,
}: {
  slug: string;
  name: string;
  links: { label: string; url: string }[];
}) {
  await connection();
  const now = new Date();
  const { upcoming, past } = await getOrganizerEvents(slug, now);
  const all = [...upcoming, ...past];
  const uf = mainUf(all);

  return (
    <>
      <header className="flex flex-col gap-3">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <RegionGlyph uf={uf} className="h-5 w-5 text-green" />
            <Meta>{copy.organizer.kicker}</Meta>
          </div>
          <h1 className="text-[clamp(2rem,9vw,4.5rem)] font-bold uppercase leading-[0.9] tracking-tight">
            {name}
          </h1>
          <p className="max-w-prose text-xl leading-snug">{copy.organizer.description(name)}</p>
          {links.length > 0 && (
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-base" aria-label={copy.organizer.links}>
              {links.map((l) => (
                <li key={l.url}>
                  <a href={l.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:no-underline">
                    {l.label} ↗
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </header>
      <Rule />

      <section className="flex flex-col gap-6">
        <SectionHeading>{copy.organizer.upcoming}</SectionHeading>
        {upcoming.length ? (
          <EventDayList events={upcoming} now={now} />
        ) : (
          <p className="text-xl">{copy.organizer.empty}</p>
        )}
      </section>

      {past.length > 0 && (
        <section className="flex flex-col gap-2">
          <SectionHeading>{copy.organizer.past}</SectionHeading>
          <ul>
            {past.map((e) => (
              <li key={e.id} className="grid gap-1 border-b border-dotted border-black py-3 sm:grid-cols-[12rem_minmax(0,1fr)]">
                <span className="text-[11px] uppercase tracking-wider text-black/60 sm:pt-1">{formatWhenShort(e)}</span>
                <span>
                  <Link href={eventPath(e.slug)} className="text-xl font-bold uppercase leading-tight hover:underline">
                    {e.title}
                  </Link>
                  <span className="block font-bold uppercase tracking-tight">{cityLine(e)}</span>
                  {e.venue.name && <span className="block text-black/60">{e.venue.name}</span>}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
