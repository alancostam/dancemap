import type { Map as MapLibreMap } from "maplibre-gl";
import { BRAND } from "./brand";

/**
 * Recolore o estilo base (Positron/OpenFreeMap) para a paleta da marca:
 * terra branca, água sálvia, áreas verdes em verde translúcido, vias e limites
 * em preto translúcido, textos em preto. Pontos de interesse ficam ocultos para
 * que marcadores e artes dos eventos fiquem em primeiro plano.
 */
export function applyBrandMapStyle(map: MapLibreMap) {
  const layers = map.getStyle()?.layers ?? [];
  const set = (id: string, prop: string, value: string | number) => {
    try {
      map.setPaintProperty(id, prop as Parameters<MapLibreMap["setPaintProperty"]>[1], value);
    } catch {
      /* propriedade inexistente nesta camada */
    }
  };
  for (const layer of layers) {
    const id = layer.id;
    if (id === "points" || id === "clusters" || id === "point-selected") continue;
    const is = (re: RegExp) => re.test(id);
    switch (layer.type) {
      case "background":
        set(id, "background-color", BRAND.white);
        break;
      case "fill":
        if (is(/water/)) set(id, "fill-color", BRAND.sage);
        else if (is(/park|wood|forest|grass|landcover|green/)) set(id, "fill-color", "rgba(61,73,62,0.08)");
        else set(id, "fill-color", BRAND.white);
        set(id, "fill-outline-color", "rgba(0,0,0,0)");
        break;
      case "fill-extrusion":
        map.setLayoutProperty(id, "visibility", "none");
        break;
      case "line":
        if (is(/water|river/)) set(id, "line-color", BRAND.sage);
        else if (is(/boundary|admin/)) {
          set(id, "line-color", "rgba(0,0,0,0.45)");
        } else set(id, "line-color", "rgba(0,0,0,0.12)");
        break;
      case "symbol":
        if (is(/poi|transit|airport|rail|housenum|shield/)) {
          map.setLayoutProperty(id, "visibility", "none");
          break;
        }
        set(id, "text-color", is(/water/) ? BRAND.green : "rgba(0,0,0,0.7)");
        set(id, "text-halo-color", BRAND.white);
        set(id, "icon-opacity", 0);
        break;
    }
  }
}
