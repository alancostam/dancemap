/**
 * Grafismos da identidade usados no template:
 * - Rule: régua pontilhada dos cortes de seção.
 * - PixelField: campo de módulos de pixel (o quadrado que forma o símbolo).
 */

type Tone = "black" | "green" | "sage" | "white";
const COLOR: Record<Tone, string> = {
  black: "#000000",
  green: "#3D493E",
  sage: "#B8C6A1",
  white: "#FFFFFF",
};

/** Régua pontilhada dos cortes de seção. */
export function Rule({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`w-full shrink-0 border-t border-dotted border-black ${className}`} />;
}

/** Borda vertical reta da barra lateral. */
export function RuleVertical({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`w-px shrink-0 bg-black ${className}`} />;
}

/** Gerador pseudoaleatório determinístico (mesmo desenho no servidor e no navegador). */
function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 10000) / 10000;
  };
}

/**
 * Campo de módulos de pixel. `fade` faz a densidade cair ao longo das colunas
 * (dissolve), como uma borda que se desmancha em pixels.
 */
export function PixelField({
  cols = 48,
  rows = 4,
  density = 0.35,
  tones = ["green", "sage"],
  seed = 7,
  fade = "none",
  className = "",
  animated = false,
  motion = "none",
}: {
  cols?: number;
  rows?: number;
  density?: number;
  tones?: Tone[];
  seed?: number;
  fade?: "none" | "left" | "right" | "up" | "down";
  className?: string;
  animated?: boolean;
  /** "flow": corrente diagonal que troca o tom dos módulos, com alguns saltando uma casa. */
  motion?: "none" | "flow";
}) {
  const r = rng(seed);
  const cells: { x: number; y: number; c: string; c2: string; d: number; h: number }[] = [];
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const t =
        fade === "left" ? x / (cols - 1) :
        fade === "right" ? 1 - x / (cols - 1) :
        fade === "up" ? y / (rows - 1) :
        fade === "down" ? 1 - y / (rows - 1) : 1;
      if (r() < density * (fade === "none" ? 1 : 0.15 + 0.85 * t)) {
        const ti = Math.floor(r() * tones.length);
        // Tom de troca na corrente: o próximo da lista (com um tom só: sálvia ↔ branco, verde ↔ sálvia).
        const c2 = tones.length > 1 ? COLOR[tones[(ti + 1) % tones.length]] : tones[0] === "sage" ? COLOR.white : COLOR.sage;
        cells.push({ x, y, c: COLOR[tones[ti]], c2, d: Math.round(r() * 1200), h: r() });
      }
    }
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${cols} ${rows}`}
      // Pixels sempre quadrados: a altura acompanha a largura pela proporção do campo.
      preserveAspectRatio="xMidYMid meet"
      shapeRendering="crispEdges"
      className={className}
    >
      {cells.map((c, i) => {
        if (motion === "flow") {
          // A faixa avança da esquerda para a direita, inclinada (linhas de baixo atrasam).
          const delay = -((cols - c.x) * 0.11 + (rows - c.y) * 0.22);
          const hops = c.h > 0.86;
          return (
            <rect
              key={i}
              x={c.x}
              y={c.y}
              width={1.06}
              height={1.06}
              className={hops ? "pf-hop" : "pf-wave"}
              style={{
                fill: c.c,
                ["--c" as string]: c.c,
                ["--c2" as string]: c.c2,
                ["--hx" as string]: `${c.h > 0.93 ? -1 : 1}px`,
                ["--hy" as string]: `${c.d % 3 === 0 ? (c.y > 0 ? -1 : 1) : 0}px`,
                ["--hop" as string]: `${5 + (c.d % 5)}s`,
                animationDelay: hops ? `${delay}s, ${-(c.d / 300)}s` : `${delay}s`,
              }}
            />
          );
        }
        return (
          <rect
            key={i}
            x={c.x}
            y={c.y}
            // Leve sobreposição: sem ela, o arredondamento da tela deixa frestas finas entre vizinhos.
            width={1.06}
            height={1.06}
            fill={c.c}
            className={animated ? "pixel-blink" : undefined}
            style={animated ? { animationDelay: `${c.d}ms` } : undefined}
          />
        );
      })}
    </svg>
  );
}

/**
 * Caminho em degraus pela grade, no espírito do traço do símbolo: trechos
 * horizontais curtos alternados com subidas e descidas.
 */
function steppedPath(cols: number, rows: number, seed: number): [number, number][] {
  const r = rng(seed);
  const pts: [number, number][] = [];
  let x = 0;
  let y = Math.floor(rows / 2);
  pts.push([x, y]);
  while (x < cols - 1) {
    const run = 1 + Math.floor(r() * 3);
    for (let i = 0; i < run && x < cols - 1; i++) pts.push([++x, y]);
    if (x >= cols - 1) break;
    const dir = y <= 0 ? 1 : y >= rows - 1 ? -1 : r() < 0.5 ? -1 : 1;
    const climb = 1 + Math.floor(r() * Math.min(2, rows - 1));
    for (let i = 0; i < climb; i++) {
      const ny = y + dir;
      if (ny < 0 || ny > rows - 1) break;
      y = ny;
      pts.push([x, y]);
    }
  }
  return pts;
}

/** Contorno de um quadrado (para os módulos pequenos, como o da chamada de cadastro). */
function perimeterPath(n: number): [number, number][] {
  const pts: [number, number][] = [];
  for (let x = 0; x < n; x++) pts.push([x, 0]);
  for (let y = 1; y < n; y++) pts.push([n - 1, y]);
  for (let x = n - 2; x >= 0; x--) pts.push([x, n - 1]);
  for (let y = n - 2; y > 0; y--) pts.push([0, y]);
  return pts;
}

/**
 * Cobra de pixels: um rastro percorre o caminho em degraus (ou o contorno do
 * quadrado) sem parar; a cabeça vai em sálvia e o corpo se desfaz atrás dela.
 */
export function PixelSnake({
  cols = 16,
  rows = 5,
  seed = 3,
  shape = "steps",
  step = 70,
  body = "green",
  head = "sage",
  className = "",
}: {
  cols?: number;
  rows?: number;
  seed?: number;
  shape?: "steps" | "loop";
  /** Milissegundos por casa. */
  step?: number;
  body?: Tone;
  head?: Tone;
  className?: string;
}) {
  const path = shape === "loop" ? perimeterPath(cols) : steppedPath(cols, rows, seed);
  const h = shape === "loop" ? cols : rows;
  const loop = path.length * step;
  return (
    <svg aria-hidden="true" viewBox={`0 0 ${cols} ${h}`} shapeRendering="crispEdges" className={className}>
      {path.map(([x, y], i) => (
        <rect
          key={i}
          x={x}
          y={y}
          width={1.06}
          height={1.06}
          className="pf-trail"
          style={{
            fill: COLOR[body],
            ["--c" as string]: COLOR[body],
            ["--head" as string]: COLOR[head],
            ["--loop" as string]: `${loop}ms`,
            animationDelay: `${i * step - loop}ms`,
          }}
        />
      ))}
    </svg>
  );
}

/** Carregamento: cobra de pixels em degraus + texto. */
export function PixelLoader({ label, className = "" }: { label: string; className?: string }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 ${className}`} role="status">
      <PixelSnake cols={16} rows={5} className="h-10 w-32" seed={3} />
      <span className="text-[11px] uppercase tracking-wider text-black/60">{label}</span>
    </div>
  );
}
