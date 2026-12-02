"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import "@/lib/maplibre-client";
import Map, { Marker } from "react-map-gl/maplibre";
import { useBrandStyle } from "./use-brand-style";

export default function MiniMapCanvas({
  lat,
  lng,
  approximate,
}: {
  lat: number;
  lng: number;
  approximate: boolean;
}) {
  const { style } = useBrandStyle();
  if (!style) return <div className="h-full w-full bg-black/[0.04]" />;
  return (
    <Map
      mapStyle={style}
      initialViewState={{ latitude: lat, longitude: lng, zoom: approximate ? 12 : 15 }}
      interactive={false}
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
