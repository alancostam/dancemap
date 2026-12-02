import { getEventBySlug } from "@/lib/data";
import { eventStoryImage, STORY_THEMES, type StoryTheme } from "@/lib/og-story";

/** Story pronto para Instagram/WhatsApp (PNG 1080×1920): /evento/<slug>/story[?tema=branco] */
export async function GET(req: Request, ctx: RouteContext<"/evento/[slug]/story">) {
  const { slug } = await ctx.params;
  const e = await getEventBySlug(slug);
  if (!e) return new Response("Evento não encontrado", { status: 404 });
  const tema = new URL(req.url).searchParams.get("tema") ?? "verde";
  const res = await eventStoryImage(e, (tema in STORY_THEMES ? tema : "verde") as StoryTheme);
  res.headers.set("Content-Disposition", `inline; filename="dancemap-story-${slug}.png"`);
  res.headers.set("X-Robots-Tag", "noindex");
  return res;
}
