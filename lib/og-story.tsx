import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { BRAND } from "./brand";
import { copy } from "./copy";
import { formatShortDate } from "./dates";
import { cityLine, formatWhenShort } from "./event-format";
import { OgLogo, ogFonts } from "./og-brand";
import { SITE_DOMAIN } from "./site";
import type { DanceEvent } from "./types";

/** Story vertical (Instagram/WhatsApp): 1080×1920. */
export const storySize = { width: 1080, height: 1920 };

/** Temas do story: verde (padrão) e branco. */
export const STORY_THEMES = {
  verde: {
    bg: BRAND.green, logo: BRAND.sage, meta: BRAND.sage, title: BRAND.white, city: BRAND.sage,
    rule: BRAND.sage, ruleOp: 0.6, ctaBg: BRAND.white, ctaFg: BRAND.black,
    pixels: [[BRAND.sage, 0.28], [BRAND.black, 0.4]] as const,
  },
  branco: {
    bg: BRAND.white, logo: BRAND.green, meta: "rgba(0,0,0,0.6)", title: BRAND.black, city: BRAND.green,
    rule: BRAND.black, ruleOp: 0.7, ctaBg: BRAND.black, ctaFg: BRAND.white,
    pixels: [[BRAND.sage, 1], [BRAND.green, 1]] as const,
  },
};
export type StoryTheme = keyof typeof STORY_THEMES;
type Theme = (typeof STORY_THEMES)[StoryTheme];

/** Mesmo gerador determinístico dos grafismos do site. */
function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 10000) / 10000;
  };
}

/** Faixa de módulos de pixel que se desmancha (sutil, nas bordas do story). */
function PixelBand({ seed, fade, t: th, cols = 27, rows = 5 }: { seed: number; fade: "up" | "down"; t: Theme; cols?: number; rows?: number }) {
  const r = rng(seed);
  const cell = storySize.width / cols;
  const rects: React.ReactElement[] = [];
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const t = fade === "up" ? y / (rows - 1) : 1 - y / (rows - 1);
      if (r() < 0.38 * (0.08 + 0.92 * t ** 1.4)) {
        const [fill, op] = th.pixels[r() < 0.7 ? 0 : 1];
        rects.push(<rect key={`${x}-${y}`} x={x * cell} y={y * cell} width={cell} height={cell} fill={fill} fillOpacity={op} />);
      } else r();
    }
  return (
    <svg width={storySize.width} height={rows * cell} viewBox={`0 0 ${storySize.width} ${rows * cell}`} style={{ position: "absolute", left: 0, [fade === "up" ? "bottom" : "top"]: 0 }}>
      {rects}
    </svg>
  );
}

/** Régua pontilhada (como as do site). */
function DottedRule({ width, t: th }: { width: number; t: Theme }) {
  const n = Math.floor(width / 8);
  return (
    <svg width={width} height={3} viewBox={`0 0 ${width} 3`}>
      {Array.from({ length: n }, (_, i) => (
        <rect key={i} x={i * 8} y={0} width={3} height={3} fill={th.rule} fillOpacity={th.ruleOp} />
      ))}
    </svg>
  );
}

/**
 * Flyer inteiro, sem corte, como PNG em data URI (o gerador de imagens não lê WebP).
 * Cabe na caixa maxW × maxH mantendo a proporção original da arte.
 */
async function flyerImage(e: DanceEvent, maxW: number, maxH: number) {
  if (!e.image_url?.startsWith("/")) return null;
  try {
    const buf = await readFile(join(process.cwd(), "public", e.image_url));
    const { width = 4, height = 5 } = await sharp(buf).metadata();
    const scale = Math.min(maxW / width, maxH / height);
    const w = Math.round(width * scale);
    const h = Math.round(height * scale);
    const png = await sharp(buf).resize(w * 2, h * 2, { fit: "fill" }).png().toBuffer();
    return { src: `data:image/png;base64,${png.toString("base64")}`, w, h };
  } catch {
    return null;
  }
}

/** Sem flyer nem foto: bloco com a data e módulos de pixel da marca. */
function FallbackArt({ e, w, h, theme }: { e: DanceEvent; w: number; h: number; theme: StoryTheme }) {
  const bg = theme === "verde" ? BRAND.sage : BRAND.green;
  const fg = theme === "verde" ? BRAND.green : BRAND.sage;
  const r = rng(e.slug.length * 7 + 3);
  const cols = 12;
  const cell = w / cols;
  const rects: React.ReactElement[] = [];
  for (let y = 0; y < 8; y++)
    for (let x = 0; x < cols; x++) {
      if (r() < 0.55 * (x / (cols - 1)) * (1 - y / 8)) rects.push(<rect key={`${x}-${y}`} x={x * cell} y={y * cell} width={cell} height={cell} fill={fg} />);
    }
  const [day, month] = formatShortDate(e.starts_at).split(" ");
  return (
    <div style={{ display: "flex", position: "relative", width: w, height: h, background: bg, color: fg, padding: 48, flexDirection: "column", justifyContent: "flex-end" }}>
      <svg width={w} height={cell * 8} viewBox={`0 0 ${w} ${cell * 8}`} style={{ position: "absolute", top: 0, left: 0 }}>
        {rects}
      </svg>
      <span style={{ fontSize: 260, fontWeight: 700, lineHeight: 0.85, letterSpacing: -8 }}>{day}</span>
      <span style={{ fontSize: 48, letterSpacing: 4 }}>{month.toUpperCase()}</span>
    </div>
  );
}

export async function eventStoryImage(e: DanceEvent, theme: StoryTheme = "verde") {
  const t = STORY_THEMES[theme];
  const flyer = await flyerImage(e, 720, 900);
  // A coluna inteira (logo, régua, textos e botão) acompanha a largura do flyer.
  const FW = flyer?.w ?? 720;
  const FH = flyer?.h ?? 900;
  const title = e.title.toUpperCase();
  const titleSize = title.length > 42 ? 56 : title.length > 26 ? 66 : 80;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: t.bg,
          fontFamily: "Nimbus Sans",
          color: t.title,
        }}
      >
        <PixelBand seed={11} fade="down" t={t} />
        <PixelBand seed={29} fade="up" t={t} />

        {/* Conteúdo centralizado entre as faixas de pixel (200 px cada), alinhado à largura do flyer. */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: "100%", height: "100%", padding: "200px 0" }}>
          <div style={{ display: "flex", width: FW, justifyContent: "space-between", alignItems: "flex-end" }}>
            <OgLogo width={280} color={t.logo} />
            <span style={{ fontSize: 24, letterSpacing: 2, color: t.meta }}>
              {e.is_demo ? copy.demo.badge.toUpperCase() : SITE_DOMAIN.replace(/^www\./, "").toUpperCase()}
            </span>
          </div>
          <div style={{ display: "flex", marginTop: 26, marginBottom: 34 }}>
            <DottedRule width={FW} t={t} />
          </div>

          {flyer ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={flyer.src} width={FW} height={FH} alt="" />
          ) : (
            <FallbackArt e={e} w={FW} h={FH} theme={theme} />
          )}

          <div style={{ display: "flex", flexDirection: "column", width: FW, marginTop: 30, gap: 12 }}>
            <span style={{ fontSize: 28, letterSpacing: 2, color: t.meta }}>{formatWhenShort(e).toUpperCase()}</span>
            <span style={{ fontSize: titleSize, fontWeight: 700, lineHeight: 0.95, letterSpacing: -1 }}>{title}</span>
            <span style={{ fontSize: 30, fontWeight: 700, color: t.city }}>{cityLine(e).toUpperCase()}</span>
          </div>

          <div
            style={{
              display: "flex",
              width: FW,
              marginTop: 34,
              justifyContent: "space-between",
              alignItems: "center",
              background: t.ctaBg,
              color: t.ctaFg,
              fontSize: 34,
              fontWeight: 700,
              padding: "26px 36px",
            }}
          >
            <span>{copy.story.cta.toUpperCase()}</span>
            <span>→</span>
          </div>
        </div>
      </div>
    ),
    { ...storySize, fonts: await ogFonts() },
  );
}
