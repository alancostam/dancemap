import { LOGO_PATH } from "@/lib/logo-path";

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


/** Recortes do símbolo da logo (coordenadas do traçado vetorial). */
const FRAGMENTS = {
  top: "2690 20 520 420",
  right: "3000 180 440 520",
  bottom: "2850 480 420 440",
  left: "2660 230 420 420",
} as const;

/** Fragmento ampliado do símbolo da logo: grafismo pontual para áreas vazias. */
export function SymbolFragment({
  part = "top",
  className = "",
}: {
  part?: keyof typeof FRAGMENTS;
  className?: string;
}) {
  return (
    <svg aria-hidden="true" viewBox={FRAGMENTS[part]} className={className} preserveAspectRatio="xMidYMid meet">
      <path fill="currentColor" fillRule="evenodd" d={LOGO_PATH} />
    </svg>
  );
}
