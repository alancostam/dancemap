import { copy } from "@/lib/copy";
import { getGenreBySlug, getGenres } from "@/lib/data";
import { landingOgImage, ogSize } from "@/lib/og-landing";

export const alt = "Eventos do gênero no Dance Map";
export const size = ogSize;
export const contentType = "image/png";

export async function generateStaticParams() {
  return (await getGenres()).map((g) => ({ slug: g.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const genre = await getGenreBySlug((await params).slug);
  return landingOgImage("Gênero · Brasil", genre?.name ?? copy.brand.name);
}
