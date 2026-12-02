import type { Map as MapLibreMap } from "maplibre-gl";
import { BRAND } from "./brand";

/** Marcadores quadrados (sem cantos arredondados), desenhados como imagens do mapa. */
const PIXEL_RATIO = 2;

function hex(c: string): [number, number, number, number] {
  if (c === "transparent") return [0, 0, 0, 0];
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 255];
}

/** Quadrado de `size` px (em CSS) com borda de `border` px. */
function square(size: number, fill: string, stroke: string, border: number) {
  const s = size * PIXEL_RATIO;
  const b = border * PIXEL_RATIO;
  const data = new Uint8Array(s * s * 4);
  const [f, k] = [hex(fill), hex(stroke)];
  for (let y = 0; y < s; y++)
    for (let x = 0; x < s; x++) {
      const edge = x < b || y < b || x >= s - b || y >= s - b;
      data.set(edge ? k : f, (y * s + x) * 4);
    }
  return { width: s, height: s, data };
}

export const MARKER_IMAGES: Record<string, () => ReturnType<typeof square>> = {
  "dm-point": () => square(16, BRAND.green, BRAND.white, 2),
  "dm-point-offer": () => square(18, BRAND.green, BRAND.sage, 4),
  "dm-cluster": () => square(30, BRAND.green, BRAND.white, 2),
  "dm-selected": () => square(28, "transparent", BRAND.black, 2),
};

/** Registra os marcadores (e os recria se o estilo os pedir de novo). */
export function registerMarkerImages(map: MapLibreMap) {
  const add = (id: string) => {
    try {
      if (MARKER_IMAGES[id] && !map.hasImage(id)) map.addImage(id, MARKER_IMAGES[id](), { pixelRatio: PIXEL_RATIO });
    } catch {
      /* estilo ainda não pronto: será pedido de novo via styleimagemissing */
    }
  };
  map.on("styleimagemissing", (e) => add(e.id));
  map.on("style.load", () => Object.keys(MARKER_IMAGES).forEach(add));
  Object.keys(MARKER_IMAGES).forEach(add);
}
