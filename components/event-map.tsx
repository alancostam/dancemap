"use client";

import dynamic from "next/dynamic";
import { useCallback } from "react";
import { copy } from "@/lib/copy";
import { PixelLoader } from "./brand-graphics";
import type { DanceEvent } from "@/lib/types";

const EventMapCanvas = dynamic(() => import("./event-map-canvas"), {
  ssr: false,
  loading: () => <MapPlaceholder />,
});

function MapPlaceholder() {
  return (
    <PixelLoader label={copy.explore.loading} className="h-full w-full" />
  );
}

export function EventMap({
  events,
  initialSlug,
  focusCity,
  focusUf,
}: {
  events: DanceEvent[];
  initialSlug?: string;
  focusCity?: string;
  focusUf?: string;
}) {
  // Mantém o evento selecionado na URL (compartilhável) sem refazer a renderização no servidor.
  const onSelectSlug = useCallback((slug: string | undefined) => {
    const url = new URL(window.location.href);
    if (slug) url.searchParams.set("evento", slug);
    else url.searchParams.delete("evento");
    window.history.replaceState(null, "", url);
  }, []);

  return (
    <EventMapCanvas
      events={events}
      initialSlug={initialSlug}
      focusCity={focusCity}
      focusUf={focusUf}
      onSelectSlug={onSelectSlug}
    />
  );
}
