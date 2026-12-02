import type { Metadata } from "next";
import { PixelLoader, StepRule } from "@/components/brand-graphics";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LandingEvents } from "@/components/landing-page";
import { RegionTile } from "@/components/region-glyph";
import { copy } from "@/lib/copy";
import { getCities, getCityBySlug } from "@/lib/data";
import { isIndexable, noindex } from "@/lib/indexing";
import { cityPath } from "@/lib/site";

export async function generateStaticParams() {
  return (await getCities()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata(props: PageProps<"/cidade/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const city = await getCityBySlug(slug);
  if (!city) return { title: copy.notFound.title, robots: noindex };
  const title = copy.landing.cityTitle(city.name, city.uf);
  const description = copy.landing.cityDescription(city.name, city.uf);
  return {
    title,
    description,
    alternates: { canonical: cityPath(city.slug) },
    robots: (await isIndexable({ cidade: city.slug })) ? undefined : noindex,
    openGraph: { title, description, url: cityPath(city.slug), type: "website", locale: "pt_BR" },
  };
}

export default async function CityPage(props: PageProps<"/cidade/[slug]">) {
  const { slug } = await props.params;
  const city = await getCityBySlug(slug);
  if (!city) notFound();
  const others = (await getCities()).filter((c) => c.slug !== city.slug);

  return (
    <main className="flex w-full flex-col gap-6 px-4 pb-16 pt-4 md:px-6">
      <header className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_12rem] lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-8">
        <div className="flex flex-col gap-3">
          <h1 className="text-[clamp(2rem,9vw,4.5rem)] font-bold uppercase leading-[0.9] tracking-tight">
            {copy.landing.cityHeading(city.name)}
          </h1>
          <p className="max-w-prose text-xl leading-snug">{copy.landing.cityDescription(city.name, city.uf)}</p>
        </div>
        <RegionTile uf={city.uf} label={`${city.name.toUpperCase()} · ${city.uf}`} className="w-40 sm:w-full" />
      </header>
      <StepRule />
      <Suspense fallback={<PixelLoader label={copy.explore.loading} className="py-16" />}>
        <LandingEvents
          filters={{ cidade: city.slug }}
          relatedTitle={copy.landing.otherCities}
          related={others.map((c) => ({ href: cityPath(c.slug), label: `${c.name} · ${c.uf}` }))}
        />
      </Suspense>
    </main>
  );
}
