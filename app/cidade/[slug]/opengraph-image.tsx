import { copy } from "@/lib/copy";
import { getCities, getCityBySlug } from "@/lib/data";
import { landingOgImage, ogSize } from "@/lib/og-landing";

export const alt = "Eventos de música eletrônica na cidade, no Dance Map";
export const size = ogSize;
export const contentType = "image/png";

export async function generateStaticParams() {
  return (await getCities()).map((c) => ({ slug: c.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const city = await getCityBySlug((await params).slug);
  return landingOgImage(city?.uf ?? "", city ? copy.landing.cityHeading(city.name) : copy.brand.name);
}
