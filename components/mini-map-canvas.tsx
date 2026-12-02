"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import "@/lib/maplibre-client";
import Map, { Marker } from "react-map-gl/maplibre";
import { applyBrandMapStyle } from "@/lib/map-brand";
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
      onLoad={(ev) => applyBrandMapStyle(ev.target)}
      attributionControl={{ compact: true }}
      style={{ width: "100%", height: "100%" }}
    >
      <Marker latitude={lat} longitude={lng} anchor="center">
        {approximate ? (
          <span className="block h-16 w-16 border-2 border-dashed border-green bg-green/10" />
        ) : (
          <span className="block h-4 w-4 border-2 border-white bg-green" />
        )}
      </Marker>
    </Map>
  );
}
