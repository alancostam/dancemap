import { ImageResponse } from "next/og";
import { copy } from "./copy";
import { ogFonts, OgLogo, ogFrame, ogSize } from "./og-brand";

export { ogSize };

/** Imagem Open Graph das landing pages, na identidade da marca. */
export async function landingOgImage(kicker: string, title: string) {
  return new ImageResponse(
    (
      <div style={ogFrame}>
        <OgLogo />
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <span style={{ fontSize: 32, color: "#FFFFFF" }}>{kicker.toUpperCase()}</span>
          <span style={{ fontSize: 96, fontWeight: 700, lineHeight: 1.05 }}>{title}</span>
        </div>
        <span style={{ fontSize: 30, color: "#FFFFFF" }}>{copy.brand.tagline}</span>
      </div>
    ),
    { ...ogSize, fonts: await ogFonts() },
  );
}
