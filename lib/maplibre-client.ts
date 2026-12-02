"use client";

import { getVersion, setWorkerUrl } from "maplibre-gl";

// Worker servido de public/ (ver scripts/copy-maplibre-worker.mjs).
if (typeof window !== "undefined") {
  setWorkerUrl(
    new URL(`/maplibre/maplibre-gl-worker.mjs?v=${getVersion()}`, window.location.href).href,
  );
}
