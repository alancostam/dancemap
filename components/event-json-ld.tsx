import { dayKey } from "@/lib/dates";
import { absoluteUrl, eventPath, organizerPath } from "@/lib/site";
import type { DanceEvent } from "@/lib/types";

/** JSON-LD schema.org/MusicEvent. */
export function EventJsonLd({ event: e }: { event: DanceEvent }) {
  const url = absoluteUrl(eventPath(e.slug));
  const data = {
    "@context": "https://schema.org",
    "@type": "MusicEvent",
    name: e.title,
    description: e.description,
    url,
    // Sem horário divulgado, informa só a data (AAAA-MM-DD).
    startDate: e.time_tbd ? dayKey(new Date(e.starts_at)) : e.starts_at,
    endDate: e.time_tbd ? dayKey(new Date(e.ends_at)) : e.ends_at,
    eventStatus:
      e.status === "cancelled"
        ? "https://schema.org/EventCancelled"
        : "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    image: [e.image_url ?? `${url}/opengraph-image`],
    location: {
      "@type": "Place",
      name: e.venue.name ?? `${e.city.name}, ${e.city.uf}`,
      address: {
        "@type": "PostalAddress",
        ...(e.venue.address && { streetAddress: e.venue.address }),
        addressLocality: e.city.name,
        addressRegion: e.city.uf,
        addressCountry: "BR",
      },
      ...(e.venue.geo_precision !== "approximate" && {
        geo: { "@type": "GeoCoordinates", latitude: e.venue.lat, longitude: e.venue.lng },
      }),
    },
    ...(e.lineup.length > 0 && {
      performer: e.lineup.map((name) => ({ "@type": "PerformingGroup", name })),
    }),
    organizer: e.organizers.map((o) => ({
      "@type": "Organization",
      name: o.name,
      url: absoluteUrl(organizerPath(o.slug)),
    })),
    ...(e.ticket_url &&
      (e.price_min !== null || e.is_free) && {
        offers: {
          "@type": "Offer",
          url: absoluteUrl(`/r/evento/${e.id}`),
          price: e.is_free ? 0 : e.price_min,
          priceCurrency: "BRL",
        },
      }),
  };
  return (
    <script
      type="application/ld+json"
      // Escapa "<" para não fechar a tag script.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
