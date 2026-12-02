import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { FEATURES } from "@/lib/features";
import { getCities, getEvents, getGenres, getIndexableEvents, getOrganizers, MIN_INDEXABLE_EVENTS } from "@/lib/data";
import { absoluteUrl, cityPath, eventPath, genrePath, organizerPath } from "@/lib/site";

/** Calculado na requisição: a regra de 3 eventos futuros depende da data. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const upcoming = (await getEvents()).filter((e) => !e.is_demo);
  const count = (pred: (e: (typeof upcoming)[number]) => boolean) => upcoming.filter(pred).length;

  const cities = (await getCities()).filter(
    (c) => count((e) => e.city.slug === c.slug) >= MIN_INDEXABLE_EVENTS,
  );
  const genres = (FEATURES.GENRES ? await getGenres() : []).filter(
    (g) => count((e) => e.genres.some((x) => x.slug === g.slug)) >= MIN_INDEXABLE_EVENTS,
  );

  const organizers = (await getOrganizers()).filter(
    (o) => count((e) => e.organizers.some((x) => x.slug === o.slug)) >= MIN_INDEXABLE_EVENTS,
  );

  return [
    { url: absoluteUrl("/"), changeFrequency: "daily", priority: 1 },
    { url: absoluteUrl("/mapa"), changeFrequency: "daily", priority: 0.9 },
    { url: absoluteUrl("/participe"), changeFrequency: "monthly", priority: 0.5 },
    { url: absoluteUrl("/sobre"), changeFrequency: "monthly", priority: 0.4 },
    { url: absoluteUrl("/privacidade"), changeFrequency: "yearly", priority: 0.2 },
    ...(await getIndexableEvents()).map((e) => ({
      url: absoluteUrl(eventPath(e.slug)),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...cities.map((c) => ({ url: absoluteUrl(cityPath(c.slug)), changeFrequency: "daily" as const, priority: 0.6 })),
    ...organizers.map((o) => ({ url: absoluteUrl(organizerPath(o.slug)), changeFrequency: "daily" as const, priority: 0.6 })),
    ...genres.map((g) => ({ url: absoluteUrl(genrePath(g.slug)), changeFrequency: "daily" as const, priority: 0.6 })),
  ];
}
