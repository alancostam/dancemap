import type { DanceEvent } from "@/lib/types";

/**
 * Mini tag de destaque, logo acima do título. Uso raro e editorial (campo `highlight`).
 * Sobre o branco: bloco verde com texto sálvia. Sobre o verde: bloco branco com texto verde.
 */
export function HighlightTag({
  e,
  onGreen = false,
  className = "",
}: {
  e: DanceEvent;
  onGreen?: boolean;
  className?: string;
}) {
  if (!e.highlight) return null;
  return (
    <span
      className={`inline-flex shrink-0 items-center self-start whitespace-nowrap pb-[3px] pl-[6px] pr-[5.5px] pt-[5px] text-[9px] font-bold uppercase leading-none tracking-wider ${
        onGreen ? "bg-white text-green" : "bg-green text-sage"
      } ${className}`}
    >
      {e.highlight}
    </span>
  );
}
