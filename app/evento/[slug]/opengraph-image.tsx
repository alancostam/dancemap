import { ImageResponse } from "next/og";
import { copy } from "@/lib/copy";
import { getEventBySlug, getEventSlugs } from "@/lib/data";
import { formatWhenShort, genresLine, placeLine } from "@/lib/event-format";
import { ogFonts, OgLogo, ogFrame } from "@/lib/og-brand";

export const alt = "Arte do evento no Dance Map";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export async function generateStaticParams() {
  return (await getEventSlugs()).map((slug) => ({ slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const e = await getEventBySlug(slug);
  const title = e?.title ?? copy.brand.name;
  return new ImageResponse(
    (
      <div style={ogFrame}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28 }}>
          <OgLogo />
          {e?.is_demo && (
            <span style={{ border: "2px dashed #B8C6A1", padding: "4px 12px", fontSize: 22 }}>
              {copy.demo.badge.toUpperCase()}
            </span>
          )}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {e && genresLine(e) && (
            <span style={{ fontSize: 32, color: "#FFFFFF" }}>
              {genresLine(e)?.toUpperCase()}
            </span>
          )}
          <span style={{ fontSize: title.length > 40 ? 64 : 84, fontWeight: 700, lineHeight: 1.05 }}>
            {title}
          </span>
        </div>
        {e && (
          <div style={{ display: "flex", flexDirection: "column", fontSize: 34, gap: 6 }}>
            <span>{formatWhenShort(e)}</span>
            <span style={{ color: "#FFFFFF" }}>{placeLine(e)}</span>
          </div>
        )}
      </div>
    ),
    { ...size, fonts: await ogFonts() },
  );
}
