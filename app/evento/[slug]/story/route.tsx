import { getEventBySlug } from "@/lib/data";
import { eventStoryImage } from "@/lib/og-story";

/** Story pronto para Instagram/WhatsApp (PNG 1080×1920): /evento/<slug>/story */
export async function GET(_req: Request, ctx: RouteContext<"/evento/[slug]/story">) {
  const { slug } = await ctx.params;
  const e = await getEventBySlug(slug);
  if (!e) return new Response("Evento não encontrado", { status: 404 });
  const res = await eventStoryImage(e);
  res.headers.set("Content-Disposition", `inline; filename="dancemap-story-${slug}.png"`);
  res.headers.set("X-Robots-Tag", "noindex");
  return res;
}
