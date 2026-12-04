import type { DanceEvent } from "@/lib/types";

/**
 * Mini tag de destaque, logo acima da data. Uso raro e editorial (campo `highlight`).
 * Sobre o branco: bloco verde com texto branco. Sobre o verde: bloco branco com texto verde.
 */
export function HighlightTag({ e, onGreen = false }: { e: DanceEvent; onGreen?: boolean }) {
  if (!e.highlight) return null;
  return (
    <span
      className={`inline-flex shrink-0 items-center whitespace-nowrap px-1 py-[3px] text-[9px] font-bold uppercase leading-none tracking-wider ${
        onGreen ? "bg-white text-green" : "bg-green text-white"
      }`}
    >
      {e.highlight}
    </span>
  );
}
