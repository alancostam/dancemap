import { ImageResponse } from "next/og";
import { BRAND } from "@/lib/brand";
import { OgLogo } from "@/lib/og-brand";

// Imagem padrão de compartilhamento do site (páginas sem imagem própria).
export const alt = "Dance Map";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: BRAND.green }}>
        {/* Logo grande em sálvia, ancorada no canto inferior direito. */}
        <div style={{ position: "absolute", left: 345, top: 351, display: "flex" }}>
          <OgLogo width={753} />
        </div>
      </div>
    ),
    size,
  );
}
