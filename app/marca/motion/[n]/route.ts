import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { connection } from "next/server";
import { BRAND } from "@/lib/brand";
import { BRAZIL_GRID } from "@/lib/brazil-grid";
import { copy } from "@/lib/copy";
import { getEvents } from "@/lib/data";
import { STROKE_TRANSFORM, SYMBOL_PATH, SYMBOL_STROKE, TEXT_PATH } from "@/lib/logo-path";

/**
 * Motions de marca para o feed do Instagram (1080×1350, 4:5). Páginas fora do site
 * (noindex, sem link), com linha do tempo determinística como o story animado:
 * prévia em loop no navegador; com ?capture=1, scripts/brand-motion.mjs grava o MP4.
 * Sem informação: só grafismo da marca.
 *   1 · A palavra "dance map" se desfaz em pixels que viram o Brasil do site, e volta.
 *   2 · Composição macro: o traço do símbolo em escala gigante, planos de cor em degrau, réguas.
 *   3 · Mesma linguagem do 2, com o slogan entrando palavra a palavra, em tela cheia.
 */
const W = 1080, H = 1350;
const ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZa";

export async function GET(_req: Request, ctx: RouteContext<"/marca/motion/[n]">) {
  const { n } = await ctx.params;
  if (!["1", "2", "3"].includes(n)) return new Response("Não encontrado", { status: 404 });
  await connection();

  const events = (await getEvents({})).filter((e) => !e.is_demo);
  const k = Math.cos((BRAZIL_GRID.proj.lat0 * Math.PI) / 180);
  const byCity = new Map<string, { lat: number; lng: number; n: number }>();
  for (const e of events) {
    const c = byCity.get(e.city.slug) ?? { lat: 0, lng: 0, n: 0 };
    c.lat += e.venue.lat; c.lng += e.venue.lng; c.n++;
    byCity.set(e.city.slug, c);
  }
  const fdir = join(process.cwd(), "assets/fonts");
  const bold = await readFile(join(fdir, "NimbusSans-Bold.otf"));
  const data = {
    text: TEXT_PATH,
    symbol: SYMBOL_PATH,
    stroke: SYMBOL_STROKE,
    strokeTransform: STROKE_TRANSFORM,
    slogan: copy.brand.tagline.toUpperCase(),
    cells: BRAZIL_GRID.cells,
    ufs: BRAZIL_GRID.ufs,
    alpha: ALPHA,
    lit: [...new Set(events.map((e) => e.city.uf))],
    cities: [...byCity.values()].map((c) => ({
      x: ((c.lng / c.n) * k - BRAZIL_GRID.proj.minx) / BRAZIL_GRID.proj.size,
      y: (BRAZIL_GRID.proj.maxy - c.lat / c.n) / BRAZIL_GRID.proj.size,
    })),
  };

  const html = `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="robots" content="noindex">
<title>${copy.brand.name} · Motion ${n}</title>
<style>
@font-face { font-family: N; src: url(data:font/otf;base64,${bold.toString("base64")}) format("opentype"); font-weight: 700; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: ${W}px; height: ${H}px; overflow: hidden; background: ${BRAND.green}; }
canvas { display: block; }
</style></head>
<body><canvas id="c" width="${W}" height="${H}"></canvas>
<script>
const W = ${W}, H = ${H};
const D = ${JSON.stringify(data)};
const C = ${JSON.stringify(BRAND)};
${COMMON}
${n === "1" ? M1 : n === "2" ? M2 : M3}
</script></body></html>`;

  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex" },
  });
}

/** 1 · Palavra → Brasil em pixel → palavra (loop). Tudo é função de t. */
const M1 = String.raw`
const SECONDS = 9.6;
const r = rng(9);

// --- Palavra: o texto da logo, centralizado, amostrado numa grade de 12 px.
const TS = 8;
const TEXT = new Path2D(D.text);
const TB = { x: 0, y: 0, w: 2560, h: 920 }; // caixa do texto no viewBox da logo (medida abaixo)
(function measure() {
  const o = document.createElement("canvas"); o.width = 1500; o.height = 520;
  const g = o.getContext("2d"); g.scale(0.5, 0.5); g.fill(TEXT, "evenodd");
  const px = g.getImageData(0, 0, o.width, o.height).data;
  let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0;
  for (let y = 0; y < o.height; y++) for (let x = 0; x < o.width; x++) if (px[(y * o.width + x) * 4 + 3] > 0) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  Object.assign(TB, { x: x0 * 2, y: y0 * 2, w: (x1 - x0 + 1) * 2, h: (y1 - y0 + 1) * 2 });
})();
const TW = 888; // largura da palavra na tela
const TK = TW / TB.w, TH = TB.h * TK;
const TX = Math.round((W - TW) / 2), TY = Math.round((H - TH) / 2);
const TXT = [];
(function sample() {
  const o = document.createElement("canvas"); o.width = W; o.height = H;
  const g = o.getContext("2d");
  g.setTransform(TK, 0, 0, TK, TX - TB.x * TK, TY - TB.y * TK); g.fill(TEXT, "evenodd");
  const px = g.getImageData(0, 0, W, H).data;
  for (let y = TY; y < TY + TH; y += TS) for (let x = TX; x < TX + TW; x += TS) {
    const cx = Math.round(x + TS / 2), cy = Math.round(y + TS / 2);
    if (px[(cy * W + cx) * 4 + 3] > 127) TXT.push({ x, y });
  }
})();

// --- Brasil: a grade do site, centralizada, células de 16 px.
const G = D.cells, BS = 16, GC = G[0].length, GR = G.length;
const BX = Math.round((W - GC * BS) / 2), BY = Math.round((H - GR * BS) / 2);
const ufAt = (x, y) => { const ch = G[y] && G[y][x]; return ch && ch !== "." ? D.ufs[D.alpha.indexOf(ch)] : null; };
// Tons dos estados: o mesmo esquema do site (preto com transparência), um pouco mais forte sobre o verde.
const INACTIVE = ["rgba(0,0,0,0.16)", "rgba(0,0,0,0.26)", "rgba(0,0,0,0.11)", "rgba(0,0,0,0.33)"];
const TONE = {}; D.ufs.forEach((u, i) => (TONE[u] = (i * 7) % 4));
const LIT = new Set(D.lit);
const BR = [];
for (let y = 0; y < GR; y++) for (let x = 0; x < GC; x++) {
  const uf = ufAt(x, y); if (!uf) continue;
  let nb = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && ufAt(x + dx, y + dy)) nb++;
  if (!nb) continue; // ilhas soltas ficam de fora, como no site
  BR.push({ gx: x, gy: y, x: BX + x * BS, y: BY + y * BS, uf, lit: LIT.has(uf) });
}
// Divisas entre estados (traço branco + linha escura, como no site).
const EDGES = [];
for (const c of BR) {
  const rr = ufAt(c.gx + 1, c.gy), bb = ufAt(c.gx, c.gy + 1);
  if (rr && rr !== c.uf) EDGES.push([c.x + BS, c.y, c.x + BS, c.y + BS, c.gx]);
  if (bb && bb !== c.uf) EDGES.push([c.x, c.y + BS, c.x + BS, c.y + BS, c.gx]);
}
// Cidades com eventos: blocos verdes com contorno branco (sem número).
const BLOCK = 2.4 * BS;
const CITIES = D.cities.map((c, i) => ({ x: BX + c.x * BS - BLOCK / 2, y: BY + c.y * BS - BLOCK / 2, i }));

// --- Correspondência: módulos da palavra e do Brasil pareados de oeste para leste
// (o lado com mais módulos manda; os excedentes se fundem no destino).
const byX = (a, b) => a.x - b.x || a.y - b.y;
const srcs = TXT.slice().sort(byX), dsts = BR.slice().sort(byX);
const NP = Math.max(srcs.length, dsts.length);
const dst = [];
for (let i = 0; i < NP; i++) {
  const s = srcs[Math.floor((i * srcs.length) / NP)], d = dsts[Math.floor((i * dsts.length) / NP)];
  dst.push({ ...d, sx: s.x, sy: s.y, o: ((d.x - BX) / (GC * BS)) * 0.8 + r() * 0.12 });
}

// Linha do tempo (s): palavra · pixeliza · voa até o Brasil · estados e cidades · segura · volta.
const T_PIX = 0.7, T_GO = 1.1, MOVE = 1.1, T_LIT = 2.9, T_CITY = 3.6, T_BACK = 6.3, T_VEC = 8.7;

function cellRect(x, y, s, gap) { const g = s * gap; ctx.fillRect(x + g, y + g, s - 2 * g, s - 2 * g); }

function render(t) {
  ctx.fillStyle = C.green; ctx.fillRect(0, 0, W, H);

  // Vetor da palavra no começo e no fim do loop.
  const vecIn = t < T_PIX, vecOut = t >= T_VEC + 0.4;
  if (vecIn || vecOut) {
    ctx.save(); ctx.setTransform(TK, 0, 0, TK, TX - TB.x * TK, TY - TB.y * TK);
    ctx.fillStyle = C.sage; ctx.fill(TEXT, "evenodd"); ctx.restore();
    return;
  }

  // Ida (0→1) e volta (1→0) do voo, por célula.
  for (const c of dst) {
    let k;
    if (t < T_BACK) k = p(t, T_GO + c.o, MOVE);
    else k = 1 - p(t, T_BACK + (1.05 - c.o), MOVE);
    const e = stepq(inout(k), 7);
    const s = TS + (BS - TS) * e;
    const x = c.sx + (c.x - c.sx) * e, y = c.sy + (c.y - c.sy) * e;
    // Pixelização: o vão entre módulos abre em degraus logo depois do vetor.
    const gap = t < T_BACK ? 0.1 * stepq(p(t, T_PIX, 0.3), 3) : 0.1 * (1 - stepq(p(t, T_VEC, 0.3), 3));
    // Cor: sálvia enquanto é palavra; ao chegar, assume o tom do estado; estados com eventos acendem de oeste p/ leste.
    let col = C.sage;
    if (e === 1) {
      const litOn = c.lit && t >= T_LIT + (c.gx / GC) * 0.6 && t < T_BACK;
      col = litOn ? C.sage : INACTIVE[TONE[c.uf]];
      if (c.lit && t >= T_LIT + (c.gx / GC) * 0.6 && t < T_LIT + (c.gx / GC) * 0.6 + 0.08) col = C.white; // passagem da varredura
    }
    ctx.fillStyle = col;
    cellRect(x, y, s, gap);
  }

  // Divisas aparecem em degraus junto da varredura e somem antes da volta.
  const bIn = stepq(p(t, T_LIT - 0.3, 0.8), 6), bOut = stepq(p(t, T_BACK - 0.4, 0.4), 4);
  const bk = bIn * (1 - bOut);
  if (bk > 0) {
    ctx.lineCap = "square";
    const lim = bk * GC;
    for (const [a, b, c2, d, gx] of EDGES) {
      if (gx > lim) continue;
      ctx.strokeStyle = C.white; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c2, d); ctx.stroke();
      ctx.strokeStyle = "rgba(0,0,0,0.55)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c2, d); ctx.stroke();
    }
  }

  // Cidades: surgem piscando, depois uma de cada vez inverte (preto) como no hover do site.
  for (const b of CITIES) {
    const at = T_CITY + b.i * 0.09, f = t - at;
    if (f < 0 || t >= T_BACK - 0.2) continue;
    if (f < 0.24 && Math.floor(f / 0.08) % 2 === 1) continue;
    const hov = t > T_CITY + 1 && Math.floor((t - T_CITY - 1) / 0.35) % (CITIES.length + 2) === b.i;
    ctx.fillStyle = hov ? C.black : C.green; ctx.fillRect(b.x, b.y, BLOCK, BLOCK);
    ctx.strokeStyle = C.white; ctx.lineWidth = 3; ctx.strokeRect(b.x, b.y, BLOCK, BLOCK);
  }

}

boot(render, SECONDS);
`;

/** Utilidades comuns (rodam no navegador). */
const COMMON = String.raw`
const ctx = document.getElementById("c").getContext("2d");
const clamp = (v) => Math.max(0, Math.min(1, v));
const p = (t, a, d) => clamp((t - a) / d);
const inout = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const out3 = (x) => 1 - Math.pow(1 - x, 3);
const stepq = (x, n) => Math.round(x * n) / n; // movimento em degraus (pixel)
function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 10000) / 10000; }; }

// Traço do símbolo da logo como polilinha (só segmentos H/V), para desenhar por comprimento.
function strokePoints(d) {
  const pts = []; let x = 0, y = 0;
  const re = /([MHV])\s*(-?[\d.]+)(?:[ ,](-?[\d.]+))?/g; let m;
  while ((m = re.exec(d))) {
    if (m[1] === "M") { x = +m[2]; y = +m[3]; }
    else if (m[1] === "H") x = +m[2];
    else y = +m[2];
    pts.push([x, y]);
  }
  return pts;
}
const SYM = typeof D !== "undefined" && D.stroke ? strokePoints(D.stroke) : [];
const SYM_LEN = SYM.reduce((s, q, i) => (i ? s + Math.abs(q[0] - SYM[i - 1][0]) + Math.abs(q[1] - SYM[i - 1][1]) : 0), 0);
const SYM_FILL = typeof D !== "undefined" && D.symbol ? new Path2D(D.symbol) : null;
const ST = typeof D !== "undefined" && D.strokeTransform ? D.strokeTransform.match(/-?[\d.]+/g).map(Number) : [0, 0, 1];
const SBOX = { cx: 3040, cy: 460 }; // centro do símbolo no viewBox da logo (2600 0 880 920)
const OFF = document.createElement("canvas"); OFF.width = W; OFF.height = H;
const octx = OFF.getContext("2d");
/**
 * Símbolo da logo (forma exata) revelado pelo traço até a fração k, como na logo do site.
 * Centro (cx, cy); s = escala em relação às unidades da logo (920 de altura).
 */
function drawSymbol(cx, cy, s, k, col, alpha = 1) {
  if (k <= 0 || !SYM_FILL) return;
  octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, W, H);
  octx.globalCompositeOperation = "source-over";
  octx.setTransform(s, 0, 0, s, cx - SBOX.cx * s, cy - SBOX.cy * s);
  octx.save();
  octx.translate(ST[0], ST[1]); octx.scale(ST[2], ST[2]);
  octx.strokeStyle = "#fff"; octx.lineWidth = 110; octx.lineCap = "square"; octx.lineJoin = "miter";
  octx.beginPath();
  let left = k * SYM_LEN;
  octx.moveTo(SYM[0][0], SYM[0][1]);
  for (let i = 1; i < SYM.length && left > 0; i++) {
    const [ax, ay] = SYM[i - 1], [bx, by] = SYM[i];
    const seg = Math.abs(bx - ax) + Math.abs(by - ay);
    const f = Math.min(1, left / seg);
    octx.lineTo(ax + (bx - ax) * f, ay + (by - ay) * f);
    left -= seg;
  }
  octx.stroke();
  octx.restore();
  octx.globalCompositeOperation = "source-in";
  octx.fillStyle = col; octx.fill(SYM_FILL);
  octx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = alpha; ctx.drawImage(OFF, 0, 0); ctx.globalAlpha = 1;
}
/** Régua pontilhada em módulos quadrados (o pontilhado do site, em escala macro). */
function dots(x0, y, x1, size, gap, col) {
  ctx.fillStyle = col;
  for (let x = x0; x < x1; x += size + gap) ctx.fillRect(Math.round(x), Math.round(y), size, size);
}
function boot(render, seconds) {
  window.__setTime = (t) => render(t);
  window.__seconds = seconds;
  document.fonts.load("700 100px N").catch(() => {}).then(() => document.fonts.ready).then(() => {
    render(0);
    window.__ready = true;
    if (!new URLSearchParams(location.search).has("capture")) {
      const t0 = performance.now();
      const loop = (now) => { render(((now - t0) / 1000) % seconds); requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    }
  });
}
`;

/** 2 · Composição macro: símbolo gigante, planos de cor em degrau, réguas e escadas. */
const M2 = String.raw`
const SECONDS = 10;
const PAL = [C.black, C.sage, C.white, C.green, C.sage, C.black];
const INK = { [C.black]: C.sage, [C.sage]: C.green, [C.white]: C.black, [C.green]: C.white };
function render(t) {
  ctx.fillStyle = C.green; ctx.fillRect(0, 0, W, H);

  // A · traço do símbolo em escala gigante se desenha e sobe em degraus (0–2,6 s).
  if (t < 2.9) {
    const k = stepq(inout(p(t, 0.2, 1.6)), 14);
    const up = stepq(inout(p(t, 1.9, 0.8)), 5) * 1700;
    drawSymbol(W * 0.62, H * 0.56 - up, 2.1, k, C.sage);
    // régua macro cruzando
    const kr = stepq(p(t, 0.9, 0.7), 8);
    dots(-40, H * 0.2 - up * 0.6, -40 + kr * (W + 80), 22, 22, C.white);
  }

  // B · planos de cor entram em faixas, alternando os lados, em degraus (2,4–5 s).
  if (t >= 2.4 && t < 5.2) {
    const n = PAL.length, bh = H / n;
    for (let i = 0; i < n; i++) {
      const kin = stepq(out3(p(t, 2.4 + i * 0.08, 0.6)), 6);
      const kout = stepq(inout(p(t, 4.4 + (n - i) * 0.05, 0.6)), 6);
      const dir = i % 2 ? 1 : -1;
      const x = dir * (1 - kin) * W - dir * kout * W;
      ctx.fillStyle = PAL[i]; ctx.fillRect(x, i * bh, W + 1, bh + 1);
      // réguas e blocos dentro das faixas, na cor de contraste
      const ink = INK[PAL[i]];
      const kd = stepq(p(t, 3.0 + i * 0.07, 0.6), 10);
      dots(x + 60, i * bh + bh / 2 - 9, x + 60 + kd * (W - 120), 18, 18, ink);
      if (i % 2 === 0) { ctx.fillStyle = ink; ctx.fillRect(x + W - 60 - 90, i * bh + 34, 90 * kin, 90); }
    }
  }

  // C · escada macro: o degrau do símbolo atravessa a tela sobre sálvia (4,8–7,4 s).
  if (t >= 4.8 && t < 7.6) {
    const kin = stepq(out3(p(t, 4.8, 0.5)), 5);
    ctx.fillStyle = C.sage; ctx.fillRect(0, H * (1 - kin), W, H * kin);
    const steps = 6, sw = W / steps, sh = H / (steps + 1);
    const kl = stepq(p(t, 5.2, 1.2), steps * 2);
    ctx.strokeStyle = C.green; ctx.lineWidth = 120; ctx.lineCap = "square"; ctx.lineJoin = "miter";
    ctx.beginPath(); ctx.moveTo(-60, H - sh * 0.6);
    const segs = Math.floor(kl * steps * 2);
    let x = -60, y = H - sh * 0.6;
    for (let i = 0; i < segs; i++) { if (i % 2 === 0) x += sw; else y -= sh; ctx.lineTo(x, y); }
    ctx.stroke();
    // blocos pretos e brancos marcam alguns degraus
    for (let i = 1; i <= Math.floor(segs / 2); i++) {
      if (i % 2) continue;
      ctx.fillStyle = i % 4 ? C.white : C.black;
      ctx.fillRect(-60 + i * sw - 30, H - sh * 0.6 - i * sh - 170, 60, 60);
    }
    const kout = stepq(inout(p(t, 7.0, 0.6)), 5);
    if (kout > 0) { ctx.fillStyle = C.green; ctx.fillRect(0, 0, W, H * kout); }
  }

  // D · fecha no símbolo inteiro, centrado, com réguas; depois se apaga em degraus (7,2–10 s).
  if (t >= 7.2) {
    const k = stepq(inout(p(t, 7.3, 0.9)), 12);
    const e = stepq(p(t, 9.3, 0.5), 6);
    drawSymbol(W / 2, H / 2, 0.78, k * (1 - e), C.sage);
    const kr = stepq(p(t, 7.8, 0.6), 10) * (1 - e);
    dots(120, 200, 120 + kr * (W - 240), 10, 12, C.sage);
    dots(W - 120 - kr * (W - 240), H - 210, W - 120, 10, 12, C.sage);
  }
}
boot(render, SECONDS);
`;

/** 3 · Slogan explosivo: cada palavra em tela cheia sobre um plano de cor, depois todas juntas. */
const M3 = String.raw`
const SECONDS = 9.4;
const WORDS = (() => { const w = D.slogan.split(" "); const out = []; for (let i = 0; i < w.length; i++) { if (w[i].length <= 1 && w[i + 1]) { out.push(w[i] + " " + w[i + 1]); i++; } else out.push(w[i]); } return out; })();
const PAIRS = [[C.sage, C.green], [C.black, C.white], [C.white, C.black], [C.green, C.sage]];
const SLOT = 0.75, START = 0.3;
const r = rng(5);
function fit(text, maxW, maxH) {
  ctx.font = "700 100px N"; ctx.letterSpacing = "-4px";
  const m = ctx.measureText(text);
  return Math.min((100 * maxW) / m.width, maxH / 0.74);
}
const SIZES = WORDS.map((w) => fit(w, W - 100, H * 0.42));
const LH = (H - 260) / WORDS.length;
const STACK = WORDS.map((w) => fit(w, W - 140, LH * 0.6));
// Estilhaços: módulos quadrados grandes que voam do centro a cada palavra.
const SHARDS = WORDS.map(() => Array.from({ length: 14 }, () => ({ a: r() * Math.PI * 2, d: 380 + r() * 520, s: 30 + Math.floor(r() * 4) * 22 })));

function word(text, size, x, y, col, scale = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.font = "700 " + size + "px N"; ctx.letterSpacing = "-" + size * 0.04 + "px";
  ctx.fillStyle = col; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(text, 0, size * 0.04);
  ctx.restore();
}

function render(t) {
  ctx.fillStyle = C.green; ctx.fillRect(0, 0, W, H);
  const END = START + WORDS.length * SLOT;

  // Palavra a palavra: o plano de cor entra de um lado em degraus, a palavra bate com um "soco" em 3 degraus.
  if (t >= START && t < END + 0.1) {
    const i = Math.min(WORDS.length - 1, Math.floor((t - START) / SLOT));
    const f = t - START - i * SLOT;
    const [bg, fg] = PAIRS[i % PAIRS.length];
    const prev = i > 0 ? PAIRS[(i - 1) % PAIRS.length][0] : C.green;
    ctx.fillStyle = prev; ctx.fillRect(0, 0, W, H);
    const kw = stepq(out3(clamp(f / 0.18)), 4);
    ctx.fillStyle = bg;
    if (i % 2) ctx.fillRect(0, 0, W, H * kw); else ctx.fillRect(0, H * (1 - kw), W, H * kw);
    // estilhaços
    const ks = clamp((f - 0.05) / 0.45);
    if (ks > 0 && ks < 1) for (const s of SHARDS[i]) {
      const d = stepq(out3(ks), 5) * s.d;
      ctx.fillStyle = fg; ctx.globalAlpha = ks > 0.8 ? 0.5 : 1;
      ctx.fillRect(W / 2 + Math.cos(s.a) * d - s.s / 2, H / 2 + Math.sin(s.a) * d - s.s / 2, s.s, s.s);
    }
    ctx.globalAlpha = 1;
    // traço do símbolo gigante cruzando atrás da palavra
    if (bg !== C.black) drawSymbol(W / 2 + (i % 2 ? -1 : 1) * 260, H / 2, 1.7, stepq(clamp(f / 0.4), 8), C.black, 0.12);
    const punch = [1.45, 1.15, 0.96, 1][Math.min(3, Math.floor(f / 0.05))];
    word(WORDS[i], SIZES[i], W / 2, H / 2, fg, punch);
  }

  // Todas juntas: linhas empilhadas ocupando a tela, réguas pontilhadas entre elas.
  if (t >= END + 0.1) {
    const g = t - END - 0.1;
    const lh = LH;
    WORDS.forEach((w, i) => {
      const k = stepq(out3(clamp((g - i * 0.1) / 0.3)), 4);
      const out = stepq(inout(clamp((g - 3.0 - i * 0.06) / 0.5)), 5);
      const dir = i % 2 ? 1 : -1;
      const x = W / 2 + dir * (1 - k) * W + dir * out * W * 1.2;
      const y = 130 + lh * i + lh / 2;
      word(w, STACK[i], x, y, i === WORDS.length - 1 ? C.white : C.sage);
      if (i < WORDS.length - 1) {
        const kd = stepq(clamp((g - 0.4 - i * 0.08) / 0.4), 10) * (1 - out);
        dots(70, 130 + lh * (i + 1) - 4, 70 + kd * (W - 140), 8, 10, C.sage);
      }
    });
    // fecha no símbolo, que se desenha quando as linhas saem
    const ks = stepq(inout(clamp((g - 3.3) / 0.8)), 12);
    const e = stepq(clamp((g - 4.9) / 0.4), 6);
    drawSymbol(W / 2, H / 2, 0.78, ks * (1 - e), C.sage);
  }
}
boot(render, SECONDS);
`;
