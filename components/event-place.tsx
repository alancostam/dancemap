import { cityLine } from "@/lib/event-format";
import type { DanceEvent } from "@/lib/types";
import { RegionGlyph } from "./region-glyph";

/**
 * Cidade e UF em destaque (negrito, caixa alta, com o ícone do estado) e o
 * local logo abaixo, em tom secundário. Ordem de leitura: título, data, cidade.
 */
export function EventPlace({
  event: e,
  tone = "light",
  size = "md",
}: {
  event: DanceEvent;
  /** light: sobre fundo branco; dark: sobre o verde. */
  tone?: "light" | "dark";
  size?: "md" | "lg";
}) {
  const dark = tone === "dark";
  return (
    <div className="flex flex-col gap-0.5">
      <p className={`flex items-center gap-2 font-bold uppercase tracking-tight ${size === "lg" ? "text-xl" : "text-base"}`}>
        <RegionGlyph uf={e.city.uf} className={`h-4 w-4 shrink-0 ${dark ? "text-sage" : "text-green"}`} />
        <span>{cityLine(e)}</span>
      </p>
      {e.venue.name && (
        <p className={`${size === "lg" ? "text-lg" : "text-sm"} ${dark ? "text-white/70" : "text-black/60"}`}>{e.venue.name}</p>
      )}
    </div>
  );
}
