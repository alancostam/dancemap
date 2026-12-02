import { NextResponse, type NextRequest } from "next/server";
import { getOfferById, recordTicketClick } from "@/lib/data";
import { clickMeta, externalRedirect, safeExternalUrl } from "@/lib/redirect";
import { eventPath } from "@/lib/site";

/** Saída para o link oficial de uma oferta, registrando o clique. */
export async function GET(
  request: NextRequest,
  ctx: RouteContext<"/r/[offerId]">,
) {
  const { offerId } = await ctx.params;
  const found = await getOfferById(offerId);
  if (!found) return new NextResponse("Oferta não encontrada", { status: 404 });

  const { event, offer } = found;
  const expired = new Date(offer.valid_until).getTime() < Date.now();
  const target = expired ? null : safeExternalUrl(offer.url ?? event.ticket_url);
  if (!target) {
    return NextResponse.redirect(new URL(eventPath(event.slug), request.url), 302);
  }

  await recordTicketClick({
    kind: "offer",
    eventId: event.id,
    offerId: offer.id,
    ...clickMeta(request),
  });
  return externalRedirect(target);
}
