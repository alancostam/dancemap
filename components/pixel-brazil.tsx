"use client";

import { useState, type PointerEvent } from "react";
import { BRAZIL_GRID } from "@/lib/brazil-grid";
import { BRAND } from "@/lib/brand";
import { copy } from "@/lib/copy";

export type CityPoint = {
  slug: string;
  name: string;
  uf: string;
  count: number;
  lat: number;
  lng: number;
};

const { cols, rows, cells, ufs, proj } = BRAZIL_GRID;
const BLOCK = 2.4; // bloco da cidade, em células
const HIT = 6; // área de toque invisível, em células (≈ 35 px no celular)

function toGrid(lat: number, lng: number) {
  const k = Math.cos((proj.lat0 * Math.PI) / 180);
  return { x: (lng * k - proj.minx) / proj.size, y: (proj.maxy - lat) / proj.size };
}

/** Posiciona os blocos evitando sobreposição (desloca para leste, rumo ao mar). */
function layout(points: CityPoint[]) {
  const placed: (CityPoint & { x: number; y: number })[] = [];
  for (const p of [...points].sort((a, b) => b.count - a.count)) {
    let { x, y } = toGrid(p.lat, p.lng);
    x -= BLOCK / 2;
    y -= BLOCK / 2;
    while (placed.some((q) => Math.abs(q.x - x) < BLOCK + 0.3 && Math.abs(q.y - y) < BLOCK + 0.3)) x += BLOCK + 0.4;
    placed.push({ ...p, x, y });
  }
  return placed;
}

/**
 * Visão geral do Explorar: o Brasil em pixel, no estilo do símbolo da marca.
 * Estados com eventos ficam em sálvia; cada cidade é um bloco verde com a
 * quantidade de eventos. Selecionar uma cidade abre o mapa real dela.
 */
export function PixelBrazil({
  points,
  onSelect,
}: {
  points: CityPoint[];
  onSelect: (citySlug: string) => void;
}) {
  const [hover, setHover] = useState<string | null>(null);
  // Destaque só com mouse: no toque ele ficaria "preso" no bloco.
  const hoverIn = (slug: string) => (e: PointerEvent) => e.pointerType === "mouse" && setHover(slug);
  const hoverOut = (e: PointerEvent) => e.pointerType === "mouse" && setHover(null);
  const activeUfs = new Set(points.map((p) => p.uf));
  const blocks = layout(points);
  const sorted = [...points].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "pt-BR"));

  return (
    <div className="flex h-full flex-col gap-4 px-4 py-4 md:flex-row md:px-6">
      <div className="flex min-h-0 flex-1 items-center justify-center">
        <svg
          viewBox={`-1 -1 ${cols + 4} ${rows + 2}`}
          className="h-full max-h-full w-full max-w-[720px] touch-manipulation"
          role="img"
          aria-label={copy.map.pixelLabel}
          shapeRendering="crispEdges"
        >
          {cells.map((line, y) =>
            [...line].map((ch, x) => {
              if (ch === ".") return null;
              const uf = ufs["ABCDEFGHIJKLMNOPQRSTUVWXYZa".indexOf(ch)];
              return (
                <rect
                  key={`${x}-${y}`}
                  x={x + 0.1}
                  y={y + 0.1}
                  width={0.8}
                  height={0.8}
                  fill={activeUfs.has(uf) ? BRAND.sage : "rgba(0,0,0,0.08)"}
                />
              );
            }),
          )}
          {blocks.map((b) => {
            const on = hover === b.slug;
            return (
              <g
                key={b.slug}
                role="button"
                tabIndex={0}
                aria-label={`${b.name}, ${b.uf}: ${copy.explore.results(b.count)}`}
                className="cursor-pointer outline-none"
                onClick={() => onSelect(b.slug)}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onSelect(b.slug))}
                onPointerEnter={hoverIn(b.slug)}
                onPointerLeave={hoverOut}
                onFocus={() => setHover(b.slug)}
                onBlur={() => setHover(null)}
              >
                <rect
                  x={b.x + BLOCK / 2 - HIT / 2}
                  y={b.y + BLOCK / 2 - HIT / 2}
                  width={HIT}
                  height={HIT}
                  fill="transparent"
                />
                <rect x={b.x} y={b.y} width={BLOCK} height={BLOCK} fill={on ? BRAND.black : BRAND.green} stroke={BRAND.white} strokeWidth={0.2} />
                <text
                  x={b.x + BLOCK / 2}
                  y={b.y + BLOCK / 2}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={1.3}
                  fontWeight={700}
                  fill={on ? BRAND.white : BRAND.sage}
                  style={{ fontFamily: "var(--font-nimbus-sans)", pointerEvents: "none" }}
                >
                  {b.count}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <nav aria-label={copy.map.citiesWithEvents} className="flex flex-col md:w-72 md:shrink-0 md:justify-center">
        <p className="mb-2 text-[11px] uppercase tracking-wider text-black/60">{copy.map.citiesWithEvents}</p>
        <ul className="border-t border-dotted border-black">
          {sorted.map((p) => (
            <li key={p.slug} className="border-b border-dotted border-black">
              <button
                type="button"
                onClick={() => onSelect(p.slug)}
                onPointerEnter={hoverIn(p.slug)}
                onPointerLeave={hoverOut}
                className={`flex w-full items-baseline justify-between gap-3 py-3 text-left text-lg leading-tight ${hover === p.slug ? "underline" : ""}`}
              >
                <span className="font-bold uppercase">
                  {p.name}, {p.uf}
                </span>
                <span className="shrink-0 text-[11px] uppercase tracking-wider text-black/60">
                  {copy.explore.results(p.count)}
                </span>
              </button>
            </li>
          ))}
        </ul>
        {sorted.length === 0 && <p className="py-2 text-base">{copy.explore.empty}</p>}
      </nav>
    </div>
  );
}
