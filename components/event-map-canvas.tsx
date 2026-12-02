"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import type { FeatureCollection, Point } from "geojson";
import "@/lib/maplibre-client";
import type { GeoJSONSource } from "maplibre-gl";
import { useEffect, useMemo, useRef, useState } from "react";
import Map, {
  Layer,
  NavigationControl,
  Source,
  type LayerProps,
  type MapLayerMouseEvent,
  type MapRef,
} from "react-map-gl/maplibre";
import { copy } from "@/lib/copy";
import { applyBrandMapStyle } from "@/lib/map-brand";
import { registerMarkerImages } from "@/lib/map-markers";
import { BRAZIL_BOUNDS, MAP_FONT, MAP_STYLE_URL } from "@/lib/map-style";
import type { DanceEvent } from "@/lib/types";
import { EventPreview } from "./event-preview";

import { BRAND } from "@/lib/brand";

const SAGE = BRAND.sage;
const CLUSTER_MAX_ZOOM = 14;
// Limites do Brasil com folga (oeste-sul, leste-norte).
const BRAZIL_MAX_BOUNDS: [number, number, number, number] = [-80, -38, -28, 9];

type Bounds = [[number, number], [number, number]];

function boundsOf(events: DanceEvent[]): Bounds {
  if (events.length === 0) return BRAZIL_BOUNDS;
  let [w, s, e, n] = [180, 90, -180, -90];
  for (const ev of events) {
    w = Math.min(w, ev.venue.lng);
    e = Math.max(e, ev.venue.lng);
    s = Math.min(s, ev.venue.lat);
    n = Math.max(n, ev.venue.lat);
  }
  return [
    [w, s],
    [e, n],
  ];
}

// Marcadores quadrados (ver lib/map-markers.ts): sem cantos arredondados.
const clusterLayer: LayerProps = {
  id: "clusters",
  type: "symbol",
  filter: ["has", "point_count"],
  layout: {
    "icon-image": "dm-cluster",
    "icon-size": ["step", ["get", "point_count"], 1, 5, 1.25, 15, 1.6],
    "icon-allow-overlap": true,
    "text-field": ["get", "point_count_abbreviated"],
    "text-font": MAP_FONT,
    "text-size": 12,
    "text-allow-overlap": true,
  },
  paint: { "text-color": SAGE },
};

const pointLayer: LayerProps = {
  id: "points",
  type: "symbol",
  filter: ["!", ["has", "point_count"]],
  layout: {
    // Borda sálvia (destaque de oferta) apenas quando o evento tem oferta ativa.
    "icon-image": ["case", ["get", "hasOffer"], "dm-point-offer", "dm-point"],
    "icon-allow-overlap": true,
  },
};

export default function EventMapCanvas({
  events,
  initialSlug,
  onSelectSlug,
}: {
  events: DanceEvent[];
  initialSlug?: string;
  onSelectSlug: (slug: string | undefined) => void;
}) {
  const mapRef = useRef<MapRef>(null);
  const [cursor, setCursor] = useState<string>("");
  const [selection, setSelection] = useState<string[]>(() => {
    const ev = events.find((e) => e.slug === initialSlug);
    return ev ? [ev.id] : [];
  });
  const [index, setIndex] = useState(0);

  const byId = useMemo(
    () => new globalThis.Map(events.map((e) => [e.id, e])),
    [events],
  );
  const selected = selection
    .map((id) => byId.get(id))
    .filter((e): e is DanceEvent => Boolean(e));

  const data = useMemo<FeatureCollection<Point>>(
    () => ({
      type: "FeatureCollection",
      features: events.map((e) => ({
        type: "Feature",
        id: e.id,
        geometry: { type: "Point", coordinates: [e.venue.lng, e.venue.lat] },
        properties: { id: e.id, hasOffer: e.offers.length > 0 },
      })),
    }),
    [events],
  );

  const eventsKey = events.map((e) => e.id).join(",");
  const firstRender = useRef(true);

  // Reenquadra o mapa quando os filtros mudam o conjunto de eventos.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    mapRef.current?.fitBounds(boundsOf(events), {
      padding: 64,
      maxZoom: 12,
      duration: 600,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventsKey]);

  const initialEvent = byId.get(selection[0] ?? "");
  const initialViewState = initialEvent
    ? {
        longitude: initialEvent.venue.lng,
        latitude: initialEvent.venue.lat,
        zoom: 13,
      }
    : { bounds: boundsOf(events), fitBoundsOptions: { padding: 48, maxZoom: 12 } };

  const select = (ids: string[]) => {
    setSelection(ids);
    setIndex(0);
    onSelectSlug(ids.length ? byId.get(ids[0])?.slug : undefined);
  };

  const onClick = async (e: MapLayerMouseEvent) => {
    const features = e.features ?? [];
    const cluster = features.find((f) => f.layer.id === "clusters");
    const map = mapRef.current;
    if (cluster && map) {
      const source = map.getSource("events") as GeoJSONSource | undefined;
      const clusterId = cluster.properties?.cluster_id as number;
      if (!source) return;
      const zoom = await source.getClusterExpansionZoom(clusterId);
      const [lng, lat] = (cluster.geometry as Point).coordinates;
      map.easeTo({ center: [lng, lat], zoom: zoom + 0.5, duration: 500 });
      return;
    }
    // Vários eventos no mesmo local podem se sobrepor: mostra todos.
    const ids = [
      ...new Set(
        features
          .filter((f) => f.layer.id === "points")
          .map((f) => f.properties?.id as string),
      ),
    ];
    if (ids.length) {
      select(ids);
    } else {
      select([]);
    }
  };

  return (
    <div className="relative h-full w-full" aria-label={copy.map.label}>
      <Map
        ref={mapRef}
        mapStyle={MAP_STYLE_URL}
        initialViewState={initialViewState}
        minZoom={3.5}
        // Travado no Brasil (com folga): não dá para arrastar para outros continentes.
        maxBounds={BRAZIL_MAX_BOUNDS}
        maxZoom={17}
        interactiveLayerIds={["clusters", "points"]}
        onLoad={(ev) => {
          registerMarkerImages(ev.target);
          applyBrandMapStyle(ev.target);
        }}
        onClick={onClick}
        onMouseEnter={() => setCursor("pointer")}
        onMouseLeave={() => setCursor("")}
        cursor={cursor}
        attributionControl={{ compact: true }}
        dragRotate={false}
        touchPitch={false}
        style={{ width: "100%", height: "100%" }}
      >
        <NavigationControl position="top-right" showCompass={false} />
        <Source
          id="events"
          type="geojson"
          data={data}
          cluster
          clusterRadius={44}
          clusterMaxZoom={CLUSTER_MAX_ZOOM}
        >
          <Layer {...clusterLayer} />
          <Layer {...pointLayer} />
          <Layer
            id="point-selected"
            type="symbol"
            filter={[
              "all",
              ["!", ["has", "point_count"]],
              ["in", ["get", "id"], ["literal", selection]],
            ]}
            layout={{ "icon-image": "dm-selected", "icon-allow-overlap": true }}
          />
        </Source>
      </Map>

      {selected.length > 0 && (
        <div className="pointer-events-none absolute inset-x-3 bottom-3 z-10 flex max-h-[65%] flex-col justify-end md:inset-x-auto md:bottom-auto md:left-4 md:top-4 md:max-h-[calc(100%-2rem)] md:w-[380px] md:justify-start">
          <EventPreview
            events={selected}
            index={Math.min(index, selected.length - 1)}
            onIndexChange={(i) => {
              setIndex(i);
              onSelectSlug(selected[i]?.slug);
            }}
            onClose={() => select([])}
          />
        </div>
      )}
    </div>
  );
}
