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
import { registerMarkerImages } from "@/lib/map-markers";
import { BRAZIL_BOUNDS, MAP_FONT } from "@/lib/map-style";
import { PixelLoader } from "./brand-graphics";
import { useBrandStyle } from "./use-brand-style";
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
  focusCity,
  focusUf,
  onSelectSlug,
}: {
  /** Estado em foco: o mapa abre enquadrado nos eventos da UF. */
  focusUf?: string;
  events: DanceEvent[];
  initialSlug?: string;
  /** Cidade em foco: o mapa abre enquadrado nos eventos dela. */
  focusCity?: string;
  onSelectSlug: (slug: string | undefined) => void;
}) {
  const { style, failed } = useBrandStyle();
  const mapRef = useRef<MapRef | null>(null);
  // Registra os marcadores no instante em que o mapa nasce, antes das camadas
  // (evita marcadores "sumidos" no primeiro carregamento).
  const setMapRef = (ref: MapRef | null) => {
    if (ref && !mapRef.current) {
      registerMarkerImages(ref.getMap());
      // Pinça só aproxima/afasta: sem girar o mapa sem querer com dois dedos.
      ref.getMap().touchZoomRotate.disableRotation();
    }
    mapRef.current = ref;
  };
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
  const focusEvents = focusCity
    ? events.filter((e) => e.city.slug === focusCity)
    : focusUf
      ? events.filter((e) => e.city.uf === focusUf)
      : [];
  const initialViewState = initialEvent
    ? {
        longitude: initialEvent.venue.lng,
        latitude: initialEvent.venue.lat,
        zoom: 13,
      }
    : {
        bounds: boundsOf(focusEvents.length ? focusEvents : events),
        fitBoundsOptions: { padding: 64, maxZoom: focusEvents.length ? 13 : 12 },
      };

  const select = (ids: string[]) => {
    setSelection(ids);
    setIndex(0);
    onSelectSlug(ids.length ? byId.get(ids[0])?.slug : undefined);
  };

  const onClick = async (e: MapLayerMouseEvent) => {
    let features = e.features ?? [];
    // Toque "quase em cima": procura marcadores num raio de 22 px em volta do dedo.
    if (!features.length && mapRef.current) {
      const { x, y } = e.point;
      const R = 22;
      features = mapRef.current.queryRenderedFeatures(
        [
          [x - R, y - R],
          [x + R, y + R],
        ],
        { layers: ["clusters", "points"] },
      );
    }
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

  if (failed) {
    return (
      <div className="flex h-full w-full items-center justify-center text-sm text-black/60">{copy.map.unavailable}</div>
    );
  }
  if (!style) return <PixelLoader label={copy.explore.loading} className="h-full w-full" />;

  return (
    <div className="relative h-full w-full" aria-label={copy.map.label}>
      <Map
        ref={setMapRef}
        mapStyle={style}
        initialViewState={initialViewState}
        minZoom={3.5}
        // Travado no Brasil (com folga): não dá para arrastar para outros continentes.
        maxBounds={BRAZIL_MAX_BOUNDS}
        maxZoom={17}
        interactiveLayerIds={["clusters", "points"]}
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
        // Celular: cartão compacto, sem rolagem interna. Desktop: painel lateral que rola.
        <div className="absolute inset-x-3 bottom-3 z-10 border border-black bg-white md:inset-x-auto md:bottom-auto md:left-4 md:top-4 md:max-h-[calc(100%-2rem)] md:w-[380px] md:overflow-y-auto md:overscroll-contain">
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
