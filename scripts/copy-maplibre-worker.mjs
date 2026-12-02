// Copia o worker do MapLibre para public/: o bundler não emite esse arquivo
// sozinho, e o MapLibre tentaria buscá-lo relativo ao chunk, falhando.
import { copyFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const dist = dirname(require.resolve("maplibre-gl/dist/maplibre-gl.mjs"));
const target = join(process.cwd(), "public", "maplibre");
mkdirSync(target, { recursive: true });
copyFileSync(join(dist, "maplibre-gl-worker.mjs"), join(target, "maplibre-gl-worker.mjs"));
console.log("maplibre worker → public/maplibre/maplibre-gl-worker.mjs");
