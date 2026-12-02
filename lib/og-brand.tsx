import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { BRAND } from "./brand";
import { LOGO_PATH, LOGO_VIEWBOX } from "./logo-path";

export const ogSize = { width: 1200, height: 630 };

/** Nimbus Sans para as imagens Open Graph (OTF; o gerador não lê WOFF2). */
export async function ogFonts() {
  const dir = join(process.cwd(), "assets/fonts");
  const [regular, bold] = await Promise.all([
    readFile(join(dir, "NimbusSans-Regular.otf")),
    readFile(join(dir, "NimbusSans-Bold.otf")),
  ]);
  return [
    { name: "Nimbus Sans", data: regular, weight: 400 as const, style: "normal" as const },
    { name: "Nimbus Sans", data: bold, weight: 700 as const, style: "normal" as const },
  ];
}

export function OgLogo({ width = 260, color = BRAND.sage }: { width?: number; color?: string }) {
  return (
    <svg viewBox={LOGO_VIEWBOX} width={width} height={(width * 920) / 3396}>
      <path fill={color} fillRule="evenodd" d={LOGO_PATH} />
    </svg>
  );
}

export const ogFrame = {
  width: "100%",
  height: "100%",
  display: "flex",
  flexDirection: "column" as const,
  justifyContent: "space-between",
  background: BRAND.green,
  color: BRAND.sage,
  padding: 64,
  fontFamily: "Nimbus Sans",
};
