import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LandingEvents } from "@/components/landing-page";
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
    <main className="mx-auto flex w-full max-w-screen-2xl flex-col gap-4 px-4 pb-12 pt-6 md:px-6">
      <header className="flex flex-col gap-1">
        <p className="font-mono text-xs uppercase tracking-wider text-muted">Gênero</p>
        <h1 className="text-3xl font-semibold tracking-tight md:text-5xl">
          {copy.landing.genreHeading(genre.name)}
        </h1>
        <p className="max-w-prose text-muted">{copy.landing.genreDescription(genre.name)}</p>
      </header>
      <Suspense fallback={<p className="text-sm text-muted">{copy.explore.loading}</p>}>
        <LandingEvents
          filters={{ genero: genre.slug }}
          relatedTitle={copy.landing.otherGenres}
          related={others.map((g) => ({ href: genrePath(g.slug), label: g.name }))}
        />
      </Suspense>
    </main>
  );
}
