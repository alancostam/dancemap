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
  // Tag só de emoji (ex.: "👀"): emoji maior, mesma altura do box com texto (17px).
  const emojiOnly = !/[\p{L}\p{N}]/u.test(e.highlight);
  const size = emojiOnly
    ? "h-[17px] px-[4px] text-[11px]"
    : "pb-[3px] pl-[6px] pr-[5.5px] pt-[5px] text-[9px] font-bold uppercase tracking-wider";
  return (
    <span
      className={`inline-flex shrink-0 items-center self-start whitespace-nowrap leading-none ${size} ${
        onGreen ? "bg-white text-green" : "bg-green text-sage"
      } ${className}`}
    >
      {e.highlight}
    </span>
  );
}
