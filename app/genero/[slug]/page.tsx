import type { Metadata } from "next";
import { PixelLoader, StepRule } from "@/components/brand-graphics";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LandingEvents } from "@/components/landing-page";
import { RegionTile } from "@/components/region-glyph";
import { copy } from "@/lib/copy";
import { getGenreBySlug, getGenres } from "@/lib/data";
import { isIndexable, noindex } from "@/lib/indexing";
import { genrePath } from "@/lib/site";

export async function generateStaticParams() {
  return (await getGenres()).map((g) => ({ slug: g.slug }));
}

export async function generateMetadata(props: PageProps<"/genero/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const genre = await getGenreBySlug(slug);
  if (!genre) return { title: copy.notFound.title, robots: noindex };
  const title = copy.landing.genreTitle(genre.name);
  const description = copy.landing.genreDescription(genre.name);
  return {
    title,
    description,
    alternates: { canonical: genrePath(genre.slug) },
    robots: (await isIndexable({ genero: genre.slug })) ? undefined : noindex,
    openGraph: { title, description, url: genrePath(genre.slug), type: "website", locale: "pt_BR" },
  };
}

export default async function GenrePage(props: PageProps<"/genero/[slug]">) {
  const { slug } = await props.params;
  const genre = await getGenreBySlug(slug);
  if (!genre) notFound();
  const others = (await getGenres()).filter((g) => g.slug !== genre.slug);

  return (
    <main className="flex w-full flex-col gap-6 px-4 pb-16 pt-4 md:px-6">
      <header className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_12rem] lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-8">
        <div className="flex flex-col gap-3">
          <h1 className="text-[clamp(2rem,9vw,4.5rem)] font-bold uppercase leading-[0.9] tracking-tight">
            {copy.landing.genreHeading(genre.name)}
          </h1>
          <p className="max-w-prose text-xl leading-snug">{copy.landing.genreDescription(genre.name)}</p>
        </div>
        <RegionTile uf="BR" label={`${genre.name.toUpperCase()} · BRASIL`} tone="sage" className="w-40 sm:w-full" />
      </header>
      <StepRule />
      <Suspense fallback={<PixelLoader label={copy.explore.loading} className="py-16" />}>
        <LandingEvents
          filters={{ genero: genre.slug }}
          relatedTitle={copy.landing.otherGenres}
          related={others.map((g) => ({ href: genrePath(g.slug), label: g.name }))}
        />
      </Suspense>
    </main>
  );
}
