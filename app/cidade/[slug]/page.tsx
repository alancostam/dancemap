import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LandingEvents } from "@/components/landing-page";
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
    <main className="mx-auto flex w-full max-w-screen-2xl flex-col gap-4 px-4 pb-12 pt-6 md:px-6">
      <header className="flex flex-col gap-1">
        <p className="font-mono text-xs uppercase tracking-wider text-muted">{city.uf}</p>
        <h1 className="text-3xl font-semibold tracking-tight md:text-5xl">
          {copy.landing.cityHeading(city.name)}
        </h1>
        <p className="max-w-prose text-muted">{copy.landing.cityDescription(city.name, city.uf)}</p>
      </header>
      <Suspense fallback={<p className="text-sm text-muted">{copy.explore.loading}</p>}>
        <LandingEvents
          filters={{ cidade: city.slug }}
          relatedTitle={copy.landing.otherCities}
          related={others.map((c) => ({ href: cityPath(c.slug), label: `${c.name} · ${c.uf}` }))}
        />
      </Suspense>
    </main>
  );
}
