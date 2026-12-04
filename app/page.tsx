import { connection } from "next/server";
import { Suspense } from "react";
import { PixelLoader } from "@/components/brand-graphics";
import { EventsFeed } from "@/components/events-feed";
import { FeaturedHero } from "@/components/featured-hero";
import { NearbyEvents } from "@/components/nearby-events";
import { SignupCta } from "@/components/signup-cta";
import { SectionHeading } from "@/components/section-heading";
import { copy } from "@/lib/copy";
import { getEvents, getFeaturedEvents, rankByScore } from "@/lib/data";
import { getVisitorUf } from "@/lib/geo";
import { hasExploreFilters, parseExploreParams } from "@/lib/filters";

type Params = Promise<Record<string, string | string[] | undefined>>;

/** Página inicial: 3 destaques no topo e a lista completa de eventos com filtros. */
export default function HomePage(props: PageProps<"/">) {
  return (
    <main className="flex w-full flex-1 flex-col">
      <h1 className="sr-only">
        {copy.brand.name}: {copy.brand.tagline}
      </h1>
      <Suspense fallback={<div className="h-[28rem] bg-green lg:h-[30rem]" />}>
        <Featured searchParams={props.searchParams} />
      </Suspense>
      <Suspense fallback={null}>
        <Nearby searchParams={props.searchParams} />
      </Suspense>
      <section aria-labelledby="todos" className="flex flex-col gap-6 px-4 pb-10 pt-10 md:px-6 md:pt-14">
        <SectionHeading id="todos" size="lg">{copy.home.allEvents}</SectionHeading>
        <Suspense fallback={<PixelLoader label={copy.explore.loading} className="py-16" />}>
          <EventsFeed searchParams={props.searchParams} />
        </Suspense>
      </section>
      <div className="px-4 pb-16 md:px-6">
        <SignupCta />
      </div>
    </main>
  );
}

/** Os destaques somem quando há filtros aplicados, para o foco ir aos resultados. */
async function Featured({ searchParams }: { searchParams: Params }) {
  const filtered = hasExploreFilters(parseExploreParams(await searchParams));
  if (filtered) return null;
  await connection();
  return <FeaturedHero events={await getFeaturedEvents()} />;
}

/** "Perto de você": estado do visitante (IP ou escolha). Some quando há filtro. */
async function Nearby({ searchParams }: { searchParams: Params }) {
  if (hasExploreFilters(parseExploreParams(await searchParams))) return null;
  await connection();
  const [uf, events] = await Promise.all([getVisitorUf(), getEvents()]);
  // Ordem por relevância (estrelas e data): o "Perto de você" pega os 3 primeiros do estado.
  return (
    <div className="px-4 pt-6 md:px-6">
      <NearbyEvents events={rankByScore(events)} uf={uf} />
    </div>
  );
}
