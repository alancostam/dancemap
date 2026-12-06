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
  inline = false,
  className = "",
}: {
  e: DanceEvent;
  onGreen?: boolean;
  /** "sm": versão menor (hoje sem uso). */
  size?: "md" | "sm";
  /** Fora do flyer, no fluxo do texto (abaixo do organizador nas miniaturas de Nossas Escolhas). */
  inline?: boolean;
  className?: string;
}) {
  if (!e.highlight) return null;
  // Tag só de emoji (ex.: "👀"): emoji maior, mesma altura do box com texto.
  const emojiOnly = !/[\p{L}\p{N}]/u.test(e.highlight);
  // A versão verde (sobre o flyer, fundo branco) é um degrau maior que a branca sobre o verde, para não sumir.
  const tier = size === "sm" ? "sm" : onGreen ? "md" : "lg";
  const box = emojiOnly
    ? { sm: "h-[19px] px-[5px] text-[12px]", md: "h-[26px] px-[7px] text-[16px]", lg: "h-[32px] px-[9px] text-[19px]" }[tier]
    : {
        sm: "gap-[5px] pb-[4px] pl-[6px] pr-[7px] pt-[5px] text-[9px]",
        md: "gap-[7px] pb-[6px] pl-[8px] pr-[10px] pt-[7px] text-[11px]",
        lg: "gap-[8px] pb-[8px] pl-[10px] pr-[12px] pt-[9px] text-[13px]",
      }[tier];
  const px = { sm: "h-[5px] w-[5px]", md: "h-[6px] w-[6px]", lg: "h-[7px] w-[7px]" }[tier];
  return (
    <span
      className={`hl-tag pointer-events-none ${inline ? "self-start" : "absolute left-0 top-0 z-[1]"} inline-flex items-center whitespace-nowrap font-bold uppercase leading-none tracking-wider ${box} ${
        onGreen ? "bg-white text-green" : "bg-green text-sage"
      } ${className}`}
    >
      {/* Módulo de pixel que pisca em degrau: o sinal de "destaque", sem brilho. */}
      {!emojiOnly && <span aria-hidden="true" className={`hl-tag-px shrink-0 bg-current ${px}`} />}
      {e.highlight}
    </span>
  );
}
