"use client";

import { useRef, useState, useSyncExternalStore, type PointerEvent } from "react";
import { BRAZIL_GRID } from "@/lib/brazil-grid";
import { BRAND } from "@/lib/brand";
import { copy } from "@/lib/copy";
import { UF_NAMES } from "@/lib/ufs";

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

const ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZa";

/** Todas as células de terra (para a onda de pixels). */
const LAND: [number, number][] = [];
cells.forEach((line, y) => [...line].forEach((ch, x) => ch !== "." && !isolated.has(`${x}-${y}`) && LAND.push([x, y])));
const RIPPLE_R = 9; // raio da onda, em células
const ufAt = (x: number, y: number) => {
  const ch = cells[y]?.[x];
  return ch && ch !== "." ? ufs[ALPHA.indexOf(ch)] : null;
};

/** Divisas: segmentos nas bordas entre células de UFs diferentes. */
const BORDERS = (() => {
  let d = "";
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const u = ufAt(x, y);
      if (!u) continue;
      const r = ufAt(x + 1, y);
      const b = ufAt(x, y + 1);
      if (r && r !== u) d += `M${x + 1} ${y}V${y + 1}`;
      if (b && b !== u) d += `M${x} ${y + 1}H${x + 1}`;
    }
  return d;
})();

/** Tons alternados (coloração de mapa) para estados vizinhos não terem o mesmo cinza. */
const UF_TONE: Record<string, number> = (() => {
  const adj = new Map<string, Set<string>>();
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const u = ufAt(x, y);
      if (!u) continue;
      for (const v of [ufAt(x + 1, y), ufAt(x, y + 1)])
        if (v && v !== u) {
          if (!adj.has(u)) adj.set(u, new Set());
          if (!adj.has(v)) adj.set(v, new Set());
          adj.get(u)!.add(v);
          adj.get(v)!.add(u);
        }
    }
  const tone: Record<string, number> = {};
  for (const u of [...ufs].sort((a, b) => (adj.get(b)?.size ?? 0) - (adj.get(a)?.size ?? 0))) {
    const used = new Set([...(adj.get(u) ?? [])].map((v) => tone[v]));
    let t = 0;
    while (used.has(t)) t++;
    tone[u] = t;
  }
  return tone;
})();
const INACTIVE = ["rgba(0,0,0,0.07)", "rgba(0,0,0,0.12)", "rgba(0,0,0,0.045)", "rgba(0,0,0,0.16)"];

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
  onSelectState,
  userUf,
}: {
  /** Estado do visitante com eventos: vira atalho no topo da lista. */
  userUf?: string | null;
  points: CityPoint[];
  onSelect: (citySlug: string) => void;
  /** Tocar num estado da lista abre o mapa enquadrado nos eventos dele. */
  onSelectState: (uf: string) => void;
}) {
  const [hover, setHover] = useState<string | null>(null);
  // Ondas de pixel: nascem onde o dedo toca (celular) ou por onde o mouse passa (desktop).
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);
  const last = useRef({ x: -99, y: -99, t: 0, id: 0 });
  const svgRef = useRef<SVGSVGElement>(null);
  const spawn = (e: PointerEvent<SVGSVGElement>, force: boolean) => {
    const svg = svgRef.current;
    const m = svg?.getScreenCTM();
    if (!svg || !m || zoom) return;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    const now = performance.now();
    const L = last.current;
    if (!force && (now - L.t < 900 || Math.hypot(pt.x - L.x, pt.y - L.y) < 4)) return;
    if (!onLand(pt.x, pt.y) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = ++L.id;
    Object.assign(L, { x: pt.x, y: pt.y, t: now });
    setRipples((r) => [...r.slice(-1), { id, x: Math.floor(pt.x), y: Math.floor(pt.y) }]);
    window.setTimeout(() => setRipples((r) => r.filter((q) => q.id !== id)), 2800);
  };

  // Zoom de saída: o país amplia em degraus até o ponto escolhido antes de abrir o mapa real.
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const zoomTo = (x: number, y: number, done: () => void) => {
    if (zoom) return;
    if (reduced()) return done();
    setZoom({ x, y });
    window.setTimeout(done, 520);
  };
  const ufCenter = (uf: string) => {
    let sx = 0, sy = 0, n = 0;
    cells.forEach((line, y) => [...line].forEach((ch, x) => {
      if (ch !== "." && ufs[ALPHA.indexOf(ch)] === uf) { sx += x; sy += y; n++; }
    }));
    return n ? { x: sx / n + 0.5, y: sy / n + 0.5 } : { x: cols / 2, y: rows / 2 };
  };
  const pickCity = (b: { slug: string; x: number; y: number }) => zoomTo(b.x + BLOCK / 2, b.y + BLOCK / 2, () => onSelect(b.slug));
  const pickState = (uf: string) => {
    const c = ufCenter(uf);
    zoomTo(c.x, c.y, () => onSelectState(uf));
  };
  // Destaque só com mouse: no toque ele ficaria "preso" no bloco.
  const hoverIn = (slug: string) => (e: PointerEvent) => e.pointerType === "mouse" && setHover(slug);
  const hoverOut = (e: PointerEvent) => e.pointerType === "mouse" && setHover(null);
  const activeUfs = new Set(points.map((p) => p.uf));
  const small = useSmallScreen();
  const BLOCK = small ? 3.6 : 2.4; // bloco da cidade, em células
  const blocks = layout(points, BLOCK);
  const states = [...points.reduce((m, p) => m.set(p.uf, (m.get(p.uf) ?? 0) + p.count), new Map<string, number>())]
    .map(([uf, count]) => ({ uf, count, name: UF_NAMES[uf] ?? uf }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "pt-BR"));

  return (
    <div className="flex flex-col gap-4 px-4 py-4 md:h-full md:flex-row md:px-6">
      <div className="flex min-h-0 items-center justify-center md:flex-1">
        <svg
          viewBox={`-1 -1 ${cols + 4} ${rows + 2}`}
          className="h-auto w-full max-w-[720px] touch-manipulation md:h-full md:max-h-full"
          role="img"
          aria-label={copy.map.pixelLabel}
          shapeRendering="crispEdges"
          ref={svgRef}
          onPointerMove={(e) => e.pointerType === "mouse" && spawn(e, false)}
          onPointerDown={(e) => e.pointerType !== "mouse" && spawn(e, true)}
          // Tocar em qualquer ponto de um estado com eventos abre o mapa dele.
          onClick={(e) => {
            const uf = (e.target as Element).getAttribute("data-uf");
            if (uf) pickState(uf);
          }}
        >
          <g
            style={{
              transformBox: "view-box",
              transformOrigin: "0 0",
              transform: zoom
                ? `translate(${zoom.x + 1}px, ${zoom.y + 1}px) scale(4) translate(${-(zoom.x + 1)}px, ${-(zoom.y + 1)}px)`
                : "none",
              opacity: zoom ? 0 : 1,
              transition: "transform 520ms steps(6, end), opacity 220ms ease-in 300ms",
            }}
          >
          {cells.map((line, y) =>
            [...line].map((ch, x) => {
              if (ch === "." || isolated.has(`${x}-${y}`)) return null;
              const uf = ufs[ALPHA.indexOf(ch)];
              return (
                <rect
                  key={`${x}-${y}`}
                  x={x + 0.1}
                  y={y + 0.1}
                  width={0.8}
                  height={0.8}
                  fill={activeUfs.has(uf) ? BRAND.sage : INACTIVE[UF_TONE[uf] % INACTIVE.length]}
                  data-uf={activeUfs.has(uf) ? uf : undefined}
                  // Estados com eventos acendem em sálvia numa varredura de oeste para leste.
                  className={activeUfs.has(uf) ? "br-light cursor-pointer" : "br-drift"}
                  style={
                    activeUfs.has(uf)
                      ? {
                          ["--from" as string]: INACTIVE[UF_TONE[uf] % INACTIVE.length],
                          ["--to" as string]: BRAND.sage,
                          animationDelay: `${120 + x * 14 + ((x * 7 + y * 13) % 5) * 20}ms`,
                        }
                      : {
                          // Estados sem eventos: corrente lenta e sutil atravessando o país (oeste → leste).
                          ["--c" as string]: INACTIVE[UF_TONE[uf] % INACTIVE.length],
                          animationDelay: `${-((cols - x) * 0.12 + y * 0.05)}s`,
                        }
                  }
                />
              );
            }),
          )}
          {/* Onda: anéis de módulos verdes que se acendem em degrau a partir do ponto e somem. */}
          {ripples.map((r) => (
            <g key={r.id} pointerEvents="none">
              {LAND.map(([x, y]) => {
                const d = Math.round(Math.hypot(x - r.x, y - r.y));
                if (d > RIPPLE_R) return null;
                return (
                  <rect
                    key={`${x}-${y}`}
                    x={x + 0.1}
                    y={y + 0.1}
                    width={0.8}
                    height={0.8}
                    fill={BRAND.green}
                    className="br-ripple"
                    style={{ animationDelay: `${d * 110}ms`, ["--o" as string]: String(1 - d / (RIPPLE_R + 2)) }}
                  />
                );
              })}
            </g>
          ))}
          <path d={BORDERS} fill="none" stroke={BRAND.white} strokeWidth={0.35} strokeLinecap="square" />
          <path d={BORDERS} fill="none" stroke="rgba(0,0,0,0.55)" strokeWidth={0.12} strokeLinecap="square" />
          {blocks.map((b, i) => {
            const on = hover === b.slug;
            return (
              <g
                key={b.slug}
                role="button"
                tabIndex={0}
                aria-label={`${b.name}, ${b.uf}: ${copy.explore.results(b.count)}`}
                className="cursor-pointer outline-none"
                onClick={(e) => {
                  e.stopPropagation();
                  pickCity(b);
                }}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), pickCity(b))}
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
                {/* Os blocos das cidades surgem depois da varredura dos estados. */}
                <g className="br-pop" style={{ animationDelay: `${700 + i * 70}ms` }}>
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
              </g>
            );
          })}
          </g>
        </svg>
      </div>

      <nav aria-label={copy.map.statesWithEvents} className="flex flex-col md:w-72 md:shrink-0 md:justify-center">
        {userUf && (
          <button
            type="button"
            onClick={() => onSelectState(userUf)}
            className="mb-4 self-start bg-black px-4 py-2 text-sm text-white hover:bg-green"
          >
            {copy.nearby.title(UF_NAMES[userUf] ?? userUf)} →
          </button>
        )}
        {points.length > 0 && <p className="mb-4 text-sm text-black/60">{copy.map.hint}</p>}
        <p className="mb-2 text-[11px] uppercase tracking-wider text-black/60">{copy.map.statesWithEvents}</p>
        <ul className="border-t border-dotted border-black">
          {states.map((st) => (
            <li key={st.uf} className="border-b border-dotted border-black">
              <button
                type="button"
                onClick={() => pickState(st.uf)}
                className="flex w-full items-baseline justify-between gap-3 py-3 text-left text-lg leading-tight hover:underline"
              >
                <span className="font-bold uppercase">{st.name}</span>
                <span className="shrink-0 text-[11px] uppercase tracking-wider text-black/60">
                  {copy.explore.results(st.count)}
                </span>
              </button>
            </li>
          ))}
        </ul>
        {states.length === 0 && <p className="py-2 text-base">{copy.explore.empty}</p>}
      </nav>
    </div>
  );
}
