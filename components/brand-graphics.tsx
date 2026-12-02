/**
 * Grafismos da identidade usados no template:
 * - StepRule: linha em degrau de pixel (do contorno do símbolo da logo).
 * - PixelField: campo de módulos de pixel (o quadrado que forma o símbolo).
 */

type Tone = "black" | "green" | "sage" | "white";
const COLOR: Record<Tone, string> = {
  black: "#000000",
  green: "#3D493E",
  sage: "#B8C6A1",
  white: "#FFFFFF",
};

/** Unidade do degrau (120 × 10), repetida na horizontal. */
const STEP_H = "M0 9H14V5H26V1H40V5H52V9H66V5H74V9H92V3H104V9H120";
/** Mesma unidade na vertical (10 × 120). */
const STEP_V = "M9 0V14H5V26H1V40H5V52H9V66H5V74H9V92H3V104H9V120";

function stepUrl(d: string, w: number, h: number, color: string) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'><path d='${d}' fill='none' stroke='${color}' stroke-width='1.5' stroke-linecap='square'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/** Régua em degrau (substitui a régua reta nos cortes principais). */
export function StepRule({
  tone = "black",
  className = "",
}: {
  tone?: Tone;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`h-[10px] w-full shrink-0 bg-repeat-x ${className}`}
      style={{ backgroundImage: stepUrl(STEP_H, 120, 10, COLOR[tone]), backgroundSize: "120px 10px" }}
    />
  );
}

/** Borda vertical em degrau (barra lateral). */
export function StepRuleVertical({ tone = "black", className = "" }: { tone?: Tone; className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`w-[10px] shrink-0 bg-repeat-y ${className}`}
      style={{ backgroundImage: stepUrl(STEP_V, 10, 120, COLOR[tone]), backgroundSize: "10px 120px" }}
    />
  );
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
}: {
  cols?: number;
  rows?: number;
  density?: number;
  tones?: Tone[];
  seed?: number;
  fade?: "none" | "left" | "right" | "up" | "down";
  className?: string;
  animated?: boolean;
}) {
  const r = rng(seed);
  const cells: { x: number; y: number; c: string; d: number }[] = [];
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const t =
        fade === "left" ? x / (cols - 1) :
        fade === "right" ? 1 - x / (cols - 1) :
        fade === "up" ? y / (rows - 1) :
        fade === "down" ? 1 - y / (rows - 1) : 1;
      if (r() < density * (fade === "none" ? 1 : 0.15 + 0.85 * t)) {
        cells.push({ x, y, c: COLOR[tones[Math.floor(r() * tones.length)]], d: Math.round(r() * 1200) });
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
      {cells.map((c, i) => (
        <rect
          key={i}
          x={c.x}
          y={c.y}
          width={1}
          height={1}
          fill={c.c}
          className={animated ? "pixel-blink" : undefined}
          style={animated ? { animationDelay: `${c.d}ms` } : undefined}
        />
      ))}
    </svg>
  );
}

/** Carregamento: campo de pixels piscando + texto. */
export function PixelLoader({ label, className = "" }: { label: string; className?: string }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 ${className}`} role="status">
      <PixelField cols={12} rows={4} density={0.5} animated className="h-8 w-24" seed={3} />
      <span className="text-[11px] uppercase tracking-wider text-black/60">{label}</span>
    </div>
  );
}
