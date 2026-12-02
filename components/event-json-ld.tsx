import { absoluteUrl, eventPath } from "@/lib/site";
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
    startDate: e.starts_at,
    endDate: e.ends_at,
    eventStatus:
      e.status === "cancelled"
        ? "https://schema.org/EventCancelled"
        : "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    image: [e.image_url ?? `${url}/opengraph-image`],
    location: {
      "@type": "Place",
      name: e.venue.name,
      address: {
        "@type": "PostalAddress",
        streetAddress: e.venue.address,
        addressLocality: e.city.name,
        addressRegion: e.city.uf,
        addressCountry: "BR",
      },
      ...(e.venue.geo_precision !== "approximate" && {
        geo: { "@type": "GeoCoordinates", latitude: e.venue.lat, longitude: e.venue.lng },
      }),
    },
    performer: e.lineup.map((name) => ({ "@type": "PerformingGroup", name })),
    organizer: {
      "@type": "Organization",
      name: e.organizer.name,
      ...(e.organizer.links?.[0] && { url: e.organizer.links[0].url }),
    },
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
