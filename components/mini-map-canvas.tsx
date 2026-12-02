"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import "@/lib/maplibre-client";
import Map, { Marker } from "react-map-gl/maplibre";
import { MAP_STYLE_URL } from "@/lib/map-style";

export default function MiniMapCanvas({
  lat,
  lng,
  approximate,
}: {
  lat: number;
  lng: number;
  approximate: boolean;
}) {
  return (
    <Map
      mapStyle={MAP_STYLE_URL}
      initialViewState={{ latitude: lat, longitude: lng, zoom: approximate ? 12 : 15 }}
      interactive={false}
      attributionControl={{ compact: true }}
      style={{ width: "100%", height: "100%" }}
    >
      <Marker latitude={lat} longitude={lng} anchor="center">
        {approximate ? (
          <span className="block h-16 w-16 rounded-full border-2 border-dashed border-ink bg-ink/10" />
        ) : (
          <span className="block h-4 w-4 rounded-full border-2 border-paper bg-ink" />
        )}
      </Marker>
    </Map>
  );
}
