import { copy } from "@/lib/copy";
import { getOrganizerBySlug, getOrganizers } from "@/lib/data";
import { landingOgImage, ogSize } from "@/lib/og-landing";

export const alt = "Eventos do produtor no Dance Map";
export const size = ogSize;
export const contentType = "image/png";

export async function generateStaticParams() {
  return (await getOrganizers()).map((o) => ({ slug: o.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const org = await getOrganizerBySlug((await params).slug);
  return landingOgImage(copy.organizer.kicker, org?.name ?? copy.brand.name);
}
