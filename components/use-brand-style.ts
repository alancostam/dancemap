"use client";

import type { StyleSpecification } from "maplibre-gl";
import { useEffect, useState } from "react";
import { loadBrandStyle } from "@/lib/map-brand";

/** Estilo do mapa já nas cores da marca; null enquanto carrega. */
export function useBrandStyle(): { style: StyleSpecification | null; failed: boolean } {
  const [style, setStyle] = useState<StyleSpecification | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    loadBrandStyle().then(
      (s) => alive && setStyle(s),
      () => alive && setFailed(true),
    );
    return () => {
      alive = false;
    };
  }, []);
  return { style, failed };
}
