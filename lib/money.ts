import { copy } from "./copy";
import type { DanceEvent } from "./types";

const brl = (fraction: number) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: fraction,
    maximumFractionDigits: fraction,
  });

/** "R$ 60" ou "R$ 59,90" (espaço comum em vez de espaço rígido). */
export function formatBRL(value: number): string {
  const fraction = Number.isInteger(value) ? 0 : 2;
  return brl(fraction).format(value).replace(/\s/g, " ");
}

/** "Gratuito", "a partir de R$ 60" ou null quando o preço não é conhecido. */
export function formatEventPrice(event: DanceEvent): string | null {
  if (event.is_free) return copy.price.free;
  if (event.price_min === null) return null;
  if (event.price_min === 0) return copy.price.freeOption;
  return `${copy.price.from} ${formatBRL(event.price_min)}`;
}
