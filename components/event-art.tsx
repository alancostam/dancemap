import Image from "next/image";
import type { DanceEvent } from "@/lib/types";
import { EventDateTile } from "./event-date-tile";

/** Arte do evento; sem imagem, usa o bloco tipográfico com a data. */
export function EventArt({
  event,
  size = "md",
  priority = false,
}: {
  event: DanceEvent;
  size?: "md" | "lg";
  priority?: boolean;
}) {
  if (!event.image_url)
    return <EventDateTile startsAt={event.starts_at} size={size} timeTbd={event.time_tbd} />;
  return size === "lg" ? (
    <Image
      src={event.image_url}
      alt={`Arte de divulgação: ${event.title}`}
      width={1200}
      height={1500}
      priority={priority}
      sizes="(min-width: 768px) 40vw, 100vw"
      className="h-auto w-full bg-green"
    />
  ) : (
    <Image
      src={event.image_url}
      alt=""
      width={160}
      height={192}
      sizes="80px"
      className="h-24 w-20 shrink-0 bg-green object-cover"
    />
  );
}
