import { ImageResponse } from "next/og";
import { copy } from "./copy";

export const ogSize = { width: 1200, height: 630 };

/** Imagem Open Graph tipográfica para landing pages. */
export function landingOgImage(kicker: string, title: string) {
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
        <span style={{ fontSize: 28 }}>{copy.brand.name}</span>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <span style={{ fontSize: 32, opacity: 0.75 }}>{kicker.toUpperCase()}</span>
          <span style={{ fontSize: 96, fontWeight: 700, lineHeight: 1.05 }}>{title}</span>
        </div>
        <span style={{ fontSize: 30, opacity: 0.75 }}>{copy.brand.tagline}</span>
      </div>
    ),
    ogSize,
  );
}
