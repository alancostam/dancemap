#!/usr/bin/env node
/**
 * Grava os motions de marca do feed (1080×1350, 4:5, H.264).
 *
 *   node scripts/brand-motion.mjs <n> [--base http://localhost:3000] [--out arquivo.mp4] [--fps 30]
 *
 * Abre /marca/motion/<n>?capture=1 num Chromium (Playwright), percorre a linha do
 * tempo quadro a quadro (window.__setTime) e junta os quadros com o ffmpeg.
 * Precisa do site rodando (npm run build && npx next start).
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const args = process.argv.slice(2);
const n = args.find((a) => !a.startsWith("--"));
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : def;
};
if (!["1", "2", "3", "4"].includes(n)) {
  console.error("Uso: node scripts/brand-motion.mjs <n> [--base URL] [--out arquivo.mp4] [--fps 30]");
  process.exit(1);
}
const base = opt("base", "http://localhost:3000");
const fps = Number(opt("fps", "30"));
const out = opt("out", `dance-map-motion-${n}.mp4`);

const dir = mkdtempSync(join(tmpdir(), "motion-"));
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
  const res = await page.goto(`${base}/marca/motion/${n}?capture=1`, { waitUntil: "networkidle" });
  if (!res || !res.ok()) throw new Error(`Página do motion não abriu (${res?.status()})`);
  await page.waitForFunction(() => window.__ready === true);
  const seconds = await page.evaluate(() => window.__seconds);
  const total = Math.round(seconds * fps);
  for (let i = 0; i < total; i++) {
    await page.evaluate((t) => window.__setTime(t), i / fps);
    await page.screenshot({ path: join(dir, `${String(i).padStart(5, "0")}.jpg`), type: "jpeg", quality: 92 });
    if (i % fps === 0) process.stdout.write(`\r${Math.round((i / total) * 100)}%`);
  }
  process.stdout.write("\r100%\n");
  execFileSync("ffmpeg", [
    "-y", "-loglevel", "error",
    "-framerate", String(fps), "-i", join(dir, "%05d.jpg"),
    "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-pix_fmt", "yuv420p",
    "-movflags", "+faststart", out,
  ]);
  console.log(`Motion salvo em ${out}`);
} finally {
  await browser.close();
  rmSync(dir, { recursive: true, force: true });
}
