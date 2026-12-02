// Converte a arte de um evento para public/eventos/<slug>.webp.
// Uso: node scripts/add-event-image.mjs <imagem> <slug> [--crop x,y,largura,altura] [--pb]
// O recorte (em pixels da imagem original) serve para extrair só a arte de um print.
// --pb: para quando não há flyer (foto do headliner ou do local): recorta em 4:5
// (centrado no ponto de interesse) e aplica P&B claro, no padrão do site.
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const [input, slug, ...rest] = process.argv.slice(2);
const cropIdx = rest.indexOf("--crop");
const crop = cropIdx >= 0 ? rest[cropIdx + 1] : null;
const pb = rest.includes("--pb");
if (!input || !slug || !/^[a-z0-9-]+$/.test(slug)) {
  console.error("Uso: node scripts/add-event-image.mjs <imagem> <slug> [--crop x,y,w,h] [--pb]");
  process.exit(1);
}

let img = sharp(input).rotate();
if (crop) {
  const [left, top, width, height] = crop.split(",").map(Number);
  img = img.extract({ left, top, width, height });
}
if (pb) {
  // 4:5 e P&B claro: cinzas suaves, sem preto chapado (contraste baixo, tudo puxado para o branco).
  img = sharp(await img.resize(1200, 1500, { fit: "cover", position: sharp.strategy.attention }).toBuffer())
    .grayscale()
    .linear(0.62, 255 * 0.36);
}

const dir = join(process.cwd(), "public", "eventos");
mkdirSync(dir, { recursive: true });
const out = join(dir, `${slug}.webp`);
const info = await img
  .resize({ width: 1200, withoutEnlargement: true })
  .webp({ quality: 82 })
  .toFile(out);
console.log(`${out} (${info.width}x${info.height}) → image_url: "/eventos/${slug}.webp"`);
