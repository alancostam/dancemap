import type { StyleSpecification } from "maplibre-gl";
import { BRAND } from "./brand";
import { MAP_STYLE_URL } from "./map-style";

type AnyLayer = StyleSpecification["layers"][number] & {
  paint?: Record<string, unknown>;
  layout?: Record<string, unknown>;
};

/**
 * Recolore o estilo base (Positron/OpenFreeMap) para a paleta da marca antes de
 * o mapa ser criado (sem "piscar" nas cores originais): terra branca, água
 * sálvia, áreas verdes em verde translúcido, vias e limites em preto
 * translúcido, textos em preto; pontos de interesse ocultos.
 */
export function brandStyle(style: StyleSpecification): StyleSpecification {
  const layers = (style.layers as AnyLayer[]).map((src) => {
    const layer = { ...src, paint: { ...(src.paint ?? {}) }, layout: { ...(src.layout ?? {}) } } as AnyLayer;
    const id = layer.id;
    const is = (re: RegExp) => re.test(id);
    const p = layer.paint!;
    const l = layer.layout!;
    switch (layer.type) {
      case "background":
        p["background-color"] = BRAND.white;
        break;
      case "fill":
        p["fill-color"] = is(/water/)
          ? BRAND.sage
          : is(/park|wood|forest|grass|landcover|green/)
            ? "rgba(61,73,62,0.08)"
            : BRAND.white;
        p["fill-outline-color"] = "rgba(0,0,0,0)";
        break;
      case "fill-extrusion":
        l.visibility = "none";
        break;
      case "line":
        // Vias leves: no zoom de cidade as linhas se sobrepõem e escurecem.
        p["line-color"] = is(/water|river/)
          ? BRAND.sage
          : is(/boundary|admin/)
            ? "rgba(0,0,0,0.35)"
            : is(/casing/)
              ? "rgba(0,0,0,0.04)"
              : "rgba(0,0,0,0.08)";
        break;
      case "symbol":
        if (is(/poi|transit|airport|rail|housenum|shield/)) {
          l.visibility = "none";
          break;
        }
        p["text-color"] = is(/water/) ? BRAND.green : "rgba(0,0,0,0.7)";
        p["text-halo-color"] = BRAND.white;
        p["icon-opacity"] = 0;
        break;
    }
    return layer;
  });
  return { ...style, layers: layers as StyleSpecification["layers"] };
}

let cached: Promise<StyleSpecification> | null = null;

/** Baixa o estilo base uma vez por sessão e devolve a versão da marca. */
export function loadBrandStyle(): Promise<StyleSpecification> {
  cached ??= fetch(MAP_STYLE_URL)
    .then((r) => {
      if (!r.ok) throw new Error(`estilo do mapa: HTTP ${r.status}`);
      return r.json() as Promise<StyleSpecification>;
    })
    .then(brandStyle)
    .catch((err) => {
      cached = null; // permite nova tentativa
      throw err;
    });
  return cached;
}
