import type { DanceEvent } from "@/lib/types";

/**
 * Mini tag de destaque, colada no canto superior esquerdo do flyer (não empurra o título,
 * que fica alinhado com os dos outros cards). Uso raro e editorial (campo `highlight`).
 * Bloco verde com texto sálvia; nos destaques sobre o verde, bloco branco com texto verde.
 * O pai precisa ser `relative`.
 */
export function HighlightTag({
  e,
  onGreen = false,
  size = "md",
  className = "",
}: {
  e: DanceEvent;
  onGreen?: boolean;
  /** "sm" só nas miniaturas da coluna de destaques. */
  size?: "md" | "sm";
  className?: string;
}) {
  if (!e.highlight) return null;
  // Tag só de emoji (ex.: "👀"): emoji maior, mesma altura do box com texto.
  const emojiOnly = !/[\p{L}\p{N}]/u.test(e.highlight);
  const box = emojiOnly
    ? size === "sm"
      ? "h-[19px] px-[5px] text-[12px]"
      : "h-[26px] px-[7px] text-[16px]"
    : size === "sm"
      ? "gap-[5px] pb-[4px] pl-[6px] pr-[7px] pt-[5px] text-[9px]"
      : "gap-[7px] pb-[6px] pl-[8px] pr-[10px] pt-[7px] text-[11px]";
  const px = size === "sm" ? "h-[5px] w-[5px]" : "h-[6px] w-[6px]";
  return (
    <span
      className={`hl-tag pointer-events-none absolute left-0 top-0 z-[1] inline-flex items-center whitespace-nowrap font-bold uppercase leading-none tracking-wider ${box} ${
        onGreen ? "bg-white text-green" : "bg-green text-sage"
      } ${className}`}
    >
      {/* Módulo de pixel que pisca em degrau: o sinal de "destaque", sem brilho. */}
      {!emojiOnly && <span aria-hidden="true" className={`hl-tag-px shrink-0 bg-current ${px}`} />}
      {e.highlight}
    </span>
  );
}
