import { REGION_GLYPHS } from "@/lib/region-glyphs";
import { Logo } from "./logo";

/**
 * Grafismo regional em pixel (contorno da UF no estilo do símbolo da logo).
 * Para o Brasil, usa o próprio símbolo da marca. Herda a cor do texto.
 */
export function RegionGlyph({ uf, className = "" }: { uf: string; className?: string }) {
  if (uf === "BR") return <Logo symbolOnly className={className} title="Brasil" />;
  const g = REGION_GLYPHS[uf];
  if (!g) return null;
  return (
    <svg viewBox={`0 0 ${g.w} ${g.h}`} className={className} role="img" aria-label={uf}>
      <path
        d={g.d}
        fill="none"
        stroke="currentColor"
        strokeWidth={1}
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

/** Bloco de marca: grafismo + rótulo "DANCE MAP / SÃO PAULO". */
export function RegionTile({
  uf,
  label,
  tone = "green",
  className = "",
}: {
  uf: string;
  label: string;
  tone?: "green" | "sage" | "black" | "white";
  className?: string;
}) {
  const tones = {
    green: "bg-green text-sage",
    sage: "bg-sage text-green",
    black: "bg-black text-white",
    white: "bg-white text-green border border-black",
  } as const;
  return (
    <div className={`flex aspect-square flex-col justify-between p-4 ${tones[tone]} ${className}`}>
      <div className="flex flex-1 items-center justify-center p-[12%]">
        <RegionGlyph uf={uf} className="h-full max-h-full w-full" />
      </div>
      <p className="text-[11px] uppercase tracking-wider">DANCE MAP / {label}</p>
    </div>
  );
}
