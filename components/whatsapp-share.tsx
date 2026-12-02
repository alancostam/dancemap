import { copy } from "@/lib/copy";
import { formatShortDate } from "@/lib/dates";
import { absoluteUrl, eventPath } from "@/lib/site";
import type { DanceEvent } from "@/lib/types";

export function whatsappHref(e: DanceEvent): string {
  const text = `${e.title} · ${formatShortDate(e.starts_at)}, ${e.city.name}/${e.city.uf}\n${absoluteUrl(eventPath(e.slug))}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function WhatsAppShare({ event }: { event: DanceEvent }) {
  return (
    <a
      href={whatsappHref(event)}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center justify-center rounded-full border border-ink px-4 py-2.5 text-sm font-medium hover:bg-ink hover:text-paper"
    >
      {copy.event.share}
    </a>
  );
}
