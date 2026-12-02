import { connection } from "next/server";
import type { Metadata } from "next";
import { getEvents, MIN_INDEXABLE_EVENTS } from "./data";
import type { EventFilters } from "./types";

/**
 * Regra de páginas vazias: cidade ou gênero só é indexável com pelo menos
 * MIN_INDEXABLE_EVENTS eventos futuros (reais, não demo).
 */
export async function isIndexable(filters: Pick<EventFilters, "cidade" | "genero">) {
  await connection();
  const events = await getEvents(filters);
  return events.filter((e) => !e.is_demo).length >= MIN_INDEXABLE_EVENTS;
}

export const noindex: Metadata["robots"] = { index: false, follow: true };
