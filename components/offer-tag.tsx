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
    <p className="inline-flex flex-wrap items-baseline gap-x-1.5 self-start bg-offer px-1.5 py-0.5 text-xs text-black">
      <span className="font-semibold">{offer.label}</span>
      {price && <span>· {price}</span>}
      <span>
        · {copy.event.offerUntil} {formatShortDate(offer.valid_until)}
      </span>
    </p>
  );
}
