// Converte a arte de um evento para public/eventos/<slug>.webp.
// Uso: node scripts/add-event-image.mjs <imagem> <slug> [--crop x,y,largura,altura]
// O recorte (em pixels da imagem original) serve para extrair só a arte de um print.
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const [input, slug, flag, crop] = process.argv.slice(2);
if (!input || !slug || !/^[a-z0-9-]+$/.test(slug)) {
  console.error("Uso: node scripts/add-event-image.mjs <imagem> <slug> [--crop x,y,w,h]");
  process.exit(1);
}

let img = sharp(input).rotate();
if (flag === "--crop" && crop) {
  const [left, top, width, height] = crop.split(",").map(Number);
  img = img.extract({ left, top, width, height });
}

const dir = join(process.cwd(), "public", "eventos");
mkdirSync(dir, { recursive: true });
const out = join(dir, `${slug}.webp`);
const info = await img
  .resize({ width: 1200, withoutEnlargement: true })
  .webp({ quality: 82 })
  .toFile(out);
console.log(`${out} (${info.width}x${info.height}) → image_url: "/eventos/${slug}.webp"`);
