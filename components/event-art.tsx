import Image from "next/image";
import type { DanceEvent } from "@/lib/types";
import { EventDateTile } from "./event-date-tile";

/** Arte do evento; sem imagem, usa o bloco com a data. */
export function EventArt({
  event,
  size = "md",
  priority = false,
  bare = false,
}: {
  /** Sem fundo de preenchimento atrás da arte (ex.: sobre o verde do topo). */
  bare?: boolean;
  event: DanceEvent;
  /** md: miniatura; card: capa de card (3:4); lg: arte da página do evento. */
  size?: "md" | "card" | "lg";
  priority?: boolean;
}) {
  if (!event.image_url)
    return <EventDateTile startsAt={event.starts_at} size={size} timeTbd={event.time_tbd} />;
  if (size === "lg")
    return (
      <Image
        src={event.image_url}
        alt={event.image_kind === "foto" ? `Foto de divulgação: ${event.title}` : `Arte de divulgação: ${event.title}`}
        width={1200}
        height={1500}
        priority={priority}
        sizes="(min-width: 1024px) 40vw, 100vw"
        className="h-auto w-full bg-green"
      />
    );
  if (size === "card")
    return (
      <Image
        src={event.image_url}
        alt=""
        width={600}
        height={750}
        sizes="(min-width: 1280px) 30vw, (min-width: 640px) 45vw, 100vw"
        // Preenche o box 3:4 sem bordas: flyers 3:4 entram inteiros; 4:5 perdem ~3,5% de cada lateral.
        className={`aspect-[3/4] w-full object-cover object-center ${bare ? "" : "bg-black/[0.04]"}`}
      />
    );
  return (
    <Image
      src={event.image_url}
      alt=""
      width={160}
      height={192}
      sizes="80px"
      className="h-24 w-20 shrink-0 bg-black/[0.04] object-contain"
    />
  );
}
