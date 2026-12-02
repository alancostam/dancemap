import { NextResponse, type NextRequest } from "next/server";
import { getEventById, recordTicketClick } from "@/lib/data";
import { clickMeta, externalRedirect, safeExternalUrl } from "@/lib/redirect";
import { eventPath } from "@/lib/site";

/** Saída para o link oficial de ingresso do evento, registrando o clique. */
export async function GET(
  request: NextRequest,
  ctx: RouteContext<"/r/evento/[eventId]">,
) {
  const { eventId } = await ctx.params;
  const event = await getEventById(eventId);
  if (!event) return new NextResponse("Evento não encontrado", { status: 404 });

  const target = safeExternalUrl(event.ticket_url);
  if (!target) {
    // Sem link oficial cadastrado: volta para a página do evento.
    return NextResponse.redirect(new URL(eventPath(event.slug), request.url), 302);
  }

  await recordTicketClick({ kind: "event", eventId: event.id, ...clickMeta(request) });
  return externalRedirect(target);
}
