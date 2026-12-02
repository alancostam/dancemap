/**
 * Estilo do mapa. Sem token do Mapbox, usa MapLibre com o estilo gratuito
 * Positron do OpenFreeMap (dados © OpenStreetMap). Para trocar por um estilo
 * Mapbox customizado, defina NEXT_PUBLIC_MAPBOX_TOKEN e altere o componente
 * do mapa para `react-map-gl/mapbox`.
 */
export const MAP_STYLE_URL =
  process.env.NEXT_PUBLIC_MAP_STYLE_URL ??
  "https://tiles.openfreemap.org/styles/positron";

/** Fontes disponíveis no servidor de glifos do estilo acima. */
export const MAP_FONT = ["Noto Sans Bold"];

/** Enquadramento inicial: Brasil. */
export const BRAZIL_BOUNDS: [[number, number], [number, number]] = [
  [-74, -34],
  [-34.5, 5.5],
];
