import { copy } from "@/lib/copy";
import { formatShortDate } from "@/lib/dates";
import { formatBRL } from "@/lib/money";
import type { Offer } from "@/lib/types";

/** Única aplicação da cor de acento: ofertas. */
export function OfferTag({ offer }: { offer: Offer }) {
  const price =
    offer.price === null
      ? null
      : offer.price === 0
        ? copy.price.free
        : formatBRL(offer.price);
  return (
    <p className="flex flex-wrap items-baseline gap-x-1.5 text-xs text-offer">
      <span className="font-semibold">{offer.label}</span>
      {price && <span>· {price}</span>}
      <span className="text-offer/80">
        · {copy.event.offerUntil} {formatShortDate(offer.valid_until)}
      </span>
    </p>
  );
}
