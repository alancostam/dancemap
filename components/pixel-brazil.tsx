"use client";

import { useState, useSyncExternalStore, type PointerEvent } from "react";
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
const HIT = 6; // área de toque invisível, em células (≈ 35 px no celular)

function toGrid(lat: number, lng: number) {
  const k = Math.cos((proj.lat0 * Math.PI) / 180);
  return { x: (lng * k - proj.minx) / proj.size, y: (proj.maxy - lat) / proj.size };
}

/** Células sem nenhuma vizinha (ilhas minúsculas) parecem defeito nessa escala: ficam de fora. */
const isolated = new Set<string>();
cells.forEach((line, y) =>
  [...line].forEach((ch, x) => {
    if (ch === ".") return;
    let n = 0;
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const c = cells[y + dy]?.[x + dx];
        if (c && c !== ".") n++;
      }
    if (n === 0) isolated.add(`${x}-${y}`);
  }),
);

/** A célula (x, y) da grade fica dentro do Brasil? */
function onLand(x: number, y: number) {
  const row = cells[Math.floor(y)];
  return Boolean(row) && row[Math.floor(x)] !== undefined && row[Math.floor(x)] !== ".";
}

/**
 * Posiciona os blocos sem sobreposição e sempre em terra: se o lugar exato
 * estiver ocupado, procura a posição livre mais próxima (em qualquer direção)
 * cujo bloco inteiro caia dentro do país. Nunca no mar.
 */
function layout(points: CityPoint[], BLOCK: number) {
  const placed: (CityPoint & { x: number; y: number })[] = [];
  const free = (x: number, y: number) =>
    !placed.some((q) => Math.abs(q.x - x) < BLOCK + 0.3 && Math.abs(q.y - y) < BLOCK + 0.3);
  const land = (x: number, y: number) =>
    onLand(x + 0.2, y + 0.2) && onLand(x + BLOCK - 0.2, y + 0.2) && onLand(x + 0.2, y + BLOCK - 0.2) && onLand(x + BLOCK - 0.2, y + BLOCK - 0.2);
  // Deslocamentos candidatos, do mais perto ao mais longe (passo de meia célula).
  const offsets: [number, number][] = [];
  for (let dx = -6; dx <= 6; dx += 0.5) for (let dy = -6; dy <= 6; dy += 0.5) offsets.push([dx, dy]);
  offsets.sort((a, b) => a[0] ** 2 + a[1] ** 2 - (b[0] ** 2 + b[1] ** 2));

  for (const p of [...points].sort((a, b) => b.count - a.count)) {
    const g = toGrid(p.lat, p.lng);
    const x0 = g.x - BLOCK / 2;
    const y0 = g.y - BLOCK / 2;
    const spot =
      offsets.find(([dx, dy]) => free(x0 + dx, y0 + dy) && land(x0 + dx, y0 + dy)) ??
      offsets.find(([dx, dy]) => free(x0 + dx, y0 + dy)) ?? [0, 0];
    placed.push({ ...p, x: x0 + spot[0], y: y0 + spot[1] });
  }
  return placed;
}

/**
 * Visão geral do Explorar: o Brasil em pixel, no estilo do símbolo da marca.
 * Estados com eventos ficam em sálvia; cada cidade é um bloco verde com a
 * quantidade de eventos. Selecionar uma cidade abre o mapa real dela.
 */
/** Telas pequenas: blocos maiores para o número ficar legível e o toque fácil. */
function useSmallScreen() {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia("(max-width: 767px)");
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia("(max-width: 767px)").matches,
    () => false,
  );
}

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
  const small = useSmallScreen();
  const BLOCK = small ? 3.6 : 2.4; // bloco da cidade, em células
  const blocks = layout(points, BLOCK);
  const sorted = [...points].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "pt-BR"));

  return (
    <div className="flex flex-col gap-4 px-4 py-4 md:h-full md:flex-row md:px-6">
      <div className="flex min-h-0 items-center justify-center md:flex-1">
        <svg
          viewBox={`-1 -1 ${cols + 4} ${rows + 2}`}
          className="h-auto w-full max-w-[720px] touch-manipulation md:h-full md:max-h-full"
          role="img"
          aria-label={copy.map.pixelLabel}
          shapeRendering="crispEdges"
        >
          {cells.map((line, y) =>
            [...line].map((ch, x) => {
              if (ch === "." || isolated.has(`${x}-${y}`)) return null;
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
                  fontSize={small ? 1.9 : 1.3}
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
