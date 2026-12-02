import { ImageResponse } from "next/og";
import { copy } from "@/lib/copy";
import { getEventBySlug, getEventSlugs } from "@/lib/data";
import { formatFullDate, formatTime } from "@/lib/dates";

export const alt = "Arte do evento no DanceMap";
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
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#141414",
          color: "#f3f0e8",
          padding: 64,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28 }}>
          <span>{copy.brand.name}</span>
          {e?.is_demo && (
            <span style={{ border: "2px dashed #f3f0e8", padding: "4px 12px", fontSize: 22 }}>
              {copy.demo.badge.toUpperCase()}
            </span>
          )}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {e && (
            <span style={{ fontSize: 32, opacity: 0.75 }}>
              {e.genres.map((g) => g.name).join(" / ").toUpperCase()}
            </span>
          )}
          <span style={{ fontSize: title.length > 40 ? 64 : 84, fontWeight: 700, lineHeight: 1.05 }}>
            {title}
          </span>
        </div>
        {e && (
          <div style={{ display: "flex", flexDirection: "column", fontSize: 34, gap: 6 }}>
            <span>
              {formatFullDate(e.starts_at)} · {formatTime(e.starts_at)}
            </span>
            <span style={{ opacity: 0.75 }}>
              {e.venue.name} · {e.city.name}, {e.city.uf}
            </span>
          </div>
        )}
      </div>
    ),
    size,
  );
}
