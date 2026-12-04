import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { PixelLoader } from "@/components/brand-graphics";
import { SectionHeading } from "@/components/section-heading";
import { SiteSearch } from "@/components/site-search";
import { copy } from "@/lib/copy";
import { getSearchIndex } from "@/lib/data";
import { noindex } from "@/lib/indexing";

// Resultado de busca não é página de conteúdo: fora do índice dos buscadores.
export const metadata: Metadata = {
  title: copy.search.title,
  robots: noindex,
  alternates: { canonical: "/busca" },
};

export default function SearchPage(props: PageProps<"/busca">) {
  return (
    <main className="flex w-full flex-col gap-6 px-4 pb-16 pt-6 md:px-6 md:pt-10">
      <SectionHeading size="lg">{copy.search.title}</SectionHeading>
      <Suspense fallback={<PixelLoader label={copy.explore.loading} className="py-16" />}>
        <Results searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}

async function Results({ searchParams }: { searchParams: PageProps<"/busca">["searchParams"] }) {
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : raw)?.slice(0, 80) ?? "";
  await connection();
  const items = await getSearchIndex();
  // Sugestões: o primeiro nome do line-up dos eventos mais relevantes (o índice já vem por pontuação).
  const suggestions = [...new Set(items.map((e) => e.lineup[0]).filter(Boolean))].slice(0, 6);
  return <SiteSearch items={items} initialQuery={q} suggestions={suggestions} />;
}
