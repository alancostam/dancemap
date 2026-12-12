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
  if (!["1", "2", "3", "4"].includes(n)) return new Response("Não encontrado", { status: 404 });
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
${n === "1" ? M1 : n === "2" ? M2 : n === "3" ? M3 : M4}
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

/** 2 · Composição macro sobre a grade de 90 px (12×15): símbolo gigante, planos em faixas, escada, símbolo. */
const M2 = String.raw`
const SECONDS = 10;
const M = 90, ROW = 270; // módulo e faixa (3 módulos): tudo anda em múltiplos disso
const PAL = [C.black, C.sage, C.white, C.green, C.sage];
const INK = { [C.black]: C.sage, [C.sage]: C.green, [C.white]: C.black, [C.green]: C.sage };
// Réguas pontilhadas que fecham exatamente nas margens (90 → 990): 23 módulos de 20 com vãos de 20.
function rule(y, k, col, d = 20) { const n = Math.round((W - 2 * M + d) / (2 * d)); const m = Math.round(k * n); ctx.fillStyle = col; for (let i = 0; i < m; i++) ctx.fillRect(M + i * 2 * d, y - d / 2, d, d); }
const SYM_S = ROW / (110 * 1.0408); // traço do símbolo com a espessura de uma faixa

function render(t) {
  ctx.fillStyle = C.green; ctx.fillRect(0, 0, W, H);

  // A · símbolo gigante se desenha e sai para cima de faixa em faixa (0–2,6 s).
  const upA = stepq(p(t, 1.9, 0.6), 5) * 5 * ROW;
  if (t < 2.5) {
    drawSymbol(W / 2 + M * 2, H / 2 - upA, SYM_S, stepq(inout(p(t, 0.2, 1.5)), 16), C.sage);
    rule(ROW - upA, stepq(p(t, 1.0, 0.6), 23), C.white);
  }

  // B · cinco faixas de cor entram pelos lados alternados, em passos de 180 px, e saem igual (2,0–5,0 s).
  for (let i = 0; i < PAL.length; i++) {
    const kin = stepq(p(t, 2.5 + i * 0.08, 0.45), 6), kout = stepq(p(t, 4.3 + (PAL.length - 1 - i) * 0.08, 0.5), 6);
    if (kin === 0 || kout === 1) continue;
    const dir = i % 2 ? 1 : -1;
    const x = dir * (1 - kin) * W - dir * kout * W;
    const y = i * ROW;
    ctx.save(); ctx.translate(x, 0);
    ctx.fillStyle = PAL[i]; ctx.fillRect(0, y, W, ROW);
    const ink = INK[PAL[i]];
    if (i % 2 === 0) rule(y + ROW / 2, stepq(p(t, 2.9 + i * 0.08, 0.6), 23), ink);
    else { ctx.fillStyle = ink; ctx.fillRect(W - 2 * M, y + M, M, M); }
    ctx.restore();
  }

  // C · escada sobre sálvia: traço de 1 módulo, degraus de 2×2 módulos, de canto a canto (4,6–7,4 s).
  if (t >= 4.6 && t < 7.6) {
    const kin = stepq(p(t, 4.6, 0.4), 5);
    ctx.fillStyle = C.sage; ctx.fillRect(0, H - kin * H, W, kin * H);
    const pts = [[-M / 2, H - M / 2]];
    for (let i = 0; i < 7; i++) { const [x, y] = pts[pts.length - 1]; pts.push([x + 2 * M, y]); pts.push([x + 2 * M, y - 2 * M]); }
    const segs = Math.floor(stepq(p(t, 5.0, 1.3), 14) * 14);
    ctx.strokeStyle = C.green; ctx.lineWidth = M; ctx.lineCap = "square"; ctx.lineJoin = "miter";
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i <= segs; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    if (segs) ctx.stroke();
    // blocos de 1 módulo no canto interno de alguns degraus (encostados no traço)
    for (let i = 1; i <= Math.floor(segs / 2); i++) {
      if (i % 2) continue;
      const [cx, cy] = pts[2 * i - 1];
      ctx.fillStyle = i % 4 ? C.white : C.black;
      ctx.fillRect(cx - M / 2 - M, cy - M / 2 - M, M, M);
    }
    const kout = stepq(p(t, 7.0, 0.5), 5);
    ctx.fillStyle = C.green; ctx.fillRect(0, 0, W, kout * H);
  }

  // D · símbolo inteiro no centro, réguas nas margens de cima e de baixo; apaga em degraus (7,2–10 s).
  if (t >= 7.2) {
    const e = stepq(p(t, 9.3, 0.5), 6);
    drawSymbol(W / 2, H / 2, 0.78, stepq(inout(p(t, 7.3, 0.9)), 16) * (1 - e), C.sage);
    const kr = stepq(p(t, 7.8, 0.6), 38) * (1 - e);
    rule(M, kr, C.sage, 12);
    rule(H - M, kr, C.sage, 12);
  }
}
boot(render, SECONDS);
`;

/** 3 · Slogan explosivo na mesma grade: palavra a palavra em tela cheia, depois empilhado nas margens. */
const M3 = String.raw`
const INTRO = 2.3; // cena de abertura: pixels grandes interagindo, antes da frase
const SECONDS = 9.1 + INTRO;
const M = 90, ROW = 270;
const WORDS = (() => { const w = D.slogan.split(" "); const out = []; for (let i = 0; i < w.length; i++) { if (w[i].length <= 1 && w[i + 1]) { out.push(w[i] + " " + w[i + 1]); i++; } else out.push(w[i]); } return out; })();
const PAIRS = [[C.sage, C.green], [C.black, C.white], [C.white, C.black], [C.green, C.sage]];
const SLOT = 0.75, START = INTRO;
const r = rng(5);
function rule(y, k, col, d = 12) { const n = Math.round((W - 2 * M + d) / (2 * d)); const m = Math.round(k * n); ctx.fillStyle = col; for (let i = 0; i < m; i++) ctx.fillRect(M + i * 2 * d, y - d / 2, d, d); }
// Métricas reais da tinta (sem as sobras laterais da fonte), para encostar nas margens.
function ink(text, size) {
  ctx.font = "700 " + size + "px N"; ctx.letterSpacing = "-" + (size * 0.03).toFixed(1) + "px";
  const m = ctx.measureText(text);
  return { l: m.actualBoundingBoxLeft, w: m.actualBoundingBoxLeft + m.actualBoundingBoxRight };
}
let CAP = 0.72;
function capRatio() { ctx.font = "700 100px N"; CAP = ctx.measureText("H").actualBoundingBoxAscent / 100; }
// Tamanho para a palavra ocupar exatamente a largura útil (900) ou a altura máxima de versal.
function fitSize(text, width, cap) { const w = ink(text, 100).w; return Math.min((100 * width) / w, cap / CAP); }
let SIZES = [], STACK = [];
// Hierarquia por relevância: conectivos ("É A") pequenos; a última palavra ("PISTA") é o ápice,
// de margem a margem; as demais compartilham um tamanho (o da mais longa na largura útil).
const isLink = (w) => w.replace(/\s/g, "").length <= 2;
function prep() {
  capRatio();
  const full = (w) => (100 * (W - 2 * M)) / ink(w, 100).w;
  const last = WORDS.length - 1;
  const mids = WORDS.filter((w, i) => i !== last && !isLink(w));
  const common = Math.min(...mids.map(full));
  // Palavra a palavra: igual, com o conectivo num quadro menor (1,5 módulo de versal).
  SIZES = WORDS.map((w, i) => (isLink(w) ? (1.5 * M) / CAP : i === last ? fitSize(w, W - 2 * M, 6 * M) : fitSize(w, W - 2 * M, 5 * M)));
  // Assinatura final: o slogan inteiro em duas linhas do mesmo tamanho, a mais longa de margem a margem.
  const words = D.slogan.split(" "); let cut = words.findIndex((w, i) => i > 0 && w.length <= 1); if (cut < 1) cut = Math.ceil(words.length / 2); // quebra antes do conectivo
  const lines = [words.slice(0, cut).join(" "), words.slice(cut).join(" ")];
  const size = Math.min(...lines.map(full));
  const cap = size * CAP, lead = cap + size * 0.3; // folga para o acento do É
  const base2 = H - M, base1 = base2 - lead;
  STACK = { lines, size, base: [base1, base2], top: base1 - cap };
}
// Texto com a tinta alinhada: x = borda esquerda da tinta; yBase = linha de base.
function text(t, size, x, yBase, col, scale = 1, cx = W / 2, cy = H / 2) {
  const m = ink(t, size);
  ctx.save(); ctx.translate(cx, cy); ctx.scale(scale, scale); ctx.translate(-cx, -cy);
  ctx.fillStyle = col; ctx.textBaseline = "alphabetic"; ctx.textAlign = "left";
  ctx.fillText(t, x + m.l, yBase);
  ctx.restore();
}
// Estilhaços: quadrados de 30/60/90 em posições da grade de 30, voam em passos.
const SHARDS = WORDS.map(() => Array.from({ length: 12 }, () => ({ a: r() * Math.PI * 2, d: 6 + Math.floor(r() * 10), s: 30 * (1 + Math.floor(r() * 3)) })));

// --- Abertura: grade de 12×15 módulos de 90 px.
const GC = W / M, GR = H / M;
const ri = rng(21);
// Cobras em degrau (como o traço do símbolo): 2 casas num sentido, 1 no outro.
function snakePath(x, y, a, b, n) { const pts = []; for (let i = 0; i < n; i++) { pts.push([x, y]); if (i % 3 === 2) { x += b[0]; y += b[1]; } else { x += a[0]; y += a[1]; } } return pts; }
const SNAKES = [
  { pts: snakePath(-1, 11, [1, 0], [0, -1], 40), head: C.white, body: C.sage, t0: 0.15 },
  { pts: snakePath(GC, 3, [-1, 0], [0, 1], 40), head: C.sage, body: C.black, t0: 0.35 },
  { pts: snakePath(3, GR, [0, -1], [1, 0], 40), head: C.white, body: C.black, t0: 0.55 },
];
const SPEED = 0.065, LEN = 6;
// Campo de módulos ao fundo: trocam de tom e alguns saltam uma casa.
const FIELD = Array.from({ length: 34 }, () => ({ x: Math.floor(ri() * GC), y: Math.floor(ri() * GR), k: ri() < 0.6 ? 0 : 1, d: ri(), h: ri() }));
// Preenchimento final: todas as casas viram sálvia, do centro para fora com ruído.
const FILL = [];
for (let y = 0; y < GR; y++) for (let x = 0; x < GC; x++) FILL.push({ x, y, o: Math.hypot(x - GC / 2 + 0.5, y - GR / 2 + 0.5) / 9.5 + ri() * 0.35 });

function intro(t) {
  ctx.fillStyle = C.green; ctx.fillRect(0, 0, W, H);
  for (const c of FIELD) {
    if (t < 0.1 + c.d * 0.5) continue;
    const ph = Math.floor((t + c.d * 3) / 0.24) % 4;
    const k = ph === 3 ? 1 - c.k : c.k;
    let dx = 0; if (c.h > 0.75 && Math.floor((t + c.d) / 0.36) % 2) dx = c.h > 0.88 ? 1 : -1;
    ctx.fillStyle = k ? "rgba(0,0,0,0.34)" : "rgba(0,0,0,0.16)"; // só preto com transparência
    ctx.fillRect((c.x + dx) * M, c.y * M, M, M);
  }
  // Cobras: onde duas se cruzam, a casa pisca em branco.
  const occ = new Map();
  for (const sn of SNAKES) {
    if (t < sn.t0) continue;
    const head = Math.floor((t - sn.t0) / SPEED);
    for (let i = LEN - 1; i >= 0; i--) {
      const idx = head - i; if (idx < 0 || idx >= sn.pts.length) continue;
      const [x, y] = sn.pts[idx]; const key = x + "," + y;
      occ.set(key, (occ.get(key) || 0) + 1);
      ctx.fillStyle = i === 0 ? sn.head : sn.body;
      ctx.fillRect(x * M, y * M, M, M);
    }
  }
  for (const [key, n] of occ) if (n > 1 && Math.floor(t / 0.06) % 2) { const [x, y] = key.split(",").map(Number); ctx.fillStyle = C.white; ctx.fillRect(x * M, y * M, M, M); }
  // Preenche a tela de sálvia casa a casa (vira o fundo do "NOSSO").
  ctx.fillStyle = C.sage;
  for (const c of FILL) if (t >= 1.45 + c.o * 0.75) ctx.fillRect(c.x * M, c.y * M, M, M);
}

function render(t) {
  ctx.fillStyle = C.green; ctx.fillRect(0, 0, W, H);
  if (t < START) { intro(t); return; }
  const END = START + WORDS.length * SLOT;

  if (t >= START && t < END) {
    const i = Math.min(WORDS.length - 1, Math.floor((t - START) / SLOT));
    const f = t - START - i * SLOT;
    const [bg, fg] = PAIRS[i % PAIRS.length];
    ctx.fillStyle = i > 0 ? PAIRS[(i - 1) % PAIRS.length][0] : C.sage; ctx.fillRect(0, 0, W, H);
    // plano novo entra faixa a faixa (5 × 270)
    const rows = Math.round(stepq(clamp(f / 0.2), 5) * 5);
    ctx.fillStyle = bg;
    if (i % 2) ctx.fillRect(0, 0, W, rows * ROW); else ctx.fillRect(0, H - rows * ROW, W, rows * ROW);
    if (bg !== C.black) drawSymbol(W / 2, H / 2, ROW / (110 * 1.0408), stepq(clamp(f / 0.45), 10), C.black, 0.1);
    // estilhaços a partir do centro
    const ks = clamp((f - 0.05) / 0.5);
    if (ks > 0 && ks < 1) {
      const st = Math.round(stepq(ks, 5) * 5);
      ctx.fillStyle = fg;
      const half = (SIZES[i] * CAP) / 2 + 45;
      for (const s of SHARDS[i]) {
        const d = st * s.d * 12;
        const x = Math.round((W / 2 + Math.cos(s.a) * d) / 30) * 30, y = Math.round((H / 2 + Math.sin(s.a) * d) / 30) * 30;
        if (Math.abs(y - H / 2) < half + s.s / 2) continue; // não cobre a palavra
        ctx.fillRect(x - s.s / 2, y - s.s / 2, s.s, s.s);
      }
    }
    // palavra: tinta de margem a margem, versal centrada na altura; soco em 3 degraus
    const size = SIZES[i], cap = size * CAP;
    const punch = [1.3, 1.1, 1][Math.min(2, Math.floor(f / 0.06))];
    text(WORDS[i], size, M, H / 2 + cap / 2, fg, punch);
  }

  if (t >= END) {
    const g = t - END;
    const e = stepq(clamp((g - 4.6) / 0.5), 5); // saída: plano verde desce faixa a faixa
    // símbolo grande no espaço de cima (de 90 até 90 acima da régua), centrado
    const ruleY = STACK.top - M / 2;
    const room = ruleY - M - M / 2;
    const sc = Math.min(room / 920, (W - 2 * M) / 880);
    drawSymbol(W / 2, M + room / 2, sc, stepq(inout(clamp(g / 0.9)), 16), C.sage);
    // régua de margem a margem e as duas linhas do slogan, alinhadas à esquerda
    rule(ruleY, stepq(clamp((g - 0.6) / 0.5), 38), C.sage);
    STACK.lines.forEach((l, i) => {
      const k = stepq(out3(clamp((g - 0.9 - i * 0.15) / 0.35)), 4);
      ctx.save(); ctx.beginPath(); ctx.rect(0, STACK.base[i] - STACK.size * CAP - 40, W, STACK.size * CAP + 60); ctx.clip();
      text(l, STACK.size, M, STACK.base[i] + (1 - k) * STACK.size * CAP * 1.2, i === 1 ? C.white : C.sage);
      ctx.restore();
    });
    if (e > 0) { ctx.fillStyle = C.green; ctx.fillRect(0, 0, W, e * H); }
  }
}
document.fonts.load("700 100px N").then(prep);
boot((t) => { if (!SIZES.length) prep(); render(t); }, SECONDS);
`;

/** 4 · Grafismos (módulos, cobras em degrau, barra de carregamento) → COMING SOON. */
const M4 = String.raw`
const SECONDS = 9.8;
const M = 90, ROW = 270, GC = W / M, GR = H / M;
const r = rng(44);
function rule(y, k, col, d = 12) { const n = Math.round((W - 2 * M + d) / (2 * d)); const m = Math.round(k * n); ctx.fillStyle = col; for (let i = 0; i < m; i++) ctx.fillRect(M + i * 2 * d, y - d / 2, d, d); }
function ink(text, size) {
  ctx.font = "700 " + size + "px N"; ctx.letterSpacing = "-" + (size * 0.03).toFixed(1) + "px";
  const m = ctx.measureText(text);
  return { l: m.actualBoundingBoxLeft, w: m.actualBoundingBoxLeft + m.actualBoundingBoxRight };
}
function text(t, size, x, yBase, col, scale = 1, cx = W / 2, cy = H / 2) {
  const m = ink(t, size);
  ctx.save(); ctx.translate(cx, cy); ctx.scale(scale, scale); ctx.translate(-cx, -cy);
  ctx.fillStyle = col; ctx.textBaseline = "alphabetic"; ctx.textAlign = "left";
  ctx.fillText(t, x + m.l, yBase);
  ctx.restore();
}
let CAP = 0.72, SIZE = 0;
function prep() {
  ctx.font = "700 100px N"; CAP = ctx.measureText("H").actualBoundingBoxAscent / 100;
  SIZE = Math.min(...["COMING", "SOON"].map((w) => (100 * (W - 2 * M)) / ink(w, 100).w));
}
const WORD_SIZE = (w) => (100 * (W - 2 * M)) / ink(w, 100).w;

// Abertura: campo de módulos e cobras em degrau (como o traço do símbolo).
function snakePath(x, y, a, b, n) { const pts = []; for (let i = 0; i < n; i++) { pts.push([x, y]); if (i % 3 === 2) { x += b[0]; y += b[1]; } else { x += a[0]; y += a[1]; } } return pts; }
const SNAKES = [
  { pts: snakePath(-1, 2, [1, 0], [0, 1], 40), head: C.white, body: C.sage, t0: 0.1 },
  { pts: snakePath(GC, 12, [-1, 0], [0, -1], 40), head: C.sage, body: C.black, t0: 0.3 },
  { pts: snakePath(8, -1, [0, 1], [-1, 0], 40), head: C.white, body: C.black, t0: 0.5 },
];
const SPEED = 0.06, LEN = 5;
const FIELD = Array.from({ length: 40 }, () => ({ x: Math.floor(r() * GC), y: Math.floor(r() * GR), k: r() < 0.6 ? 0 : 1, d: r(), h: r() }));
const BAR_Y = 7 * M; // faixa do meio da grade (linha 7 de 15)
const T_BAR = 2.0, STEP = 0.13, CELLS = 10, T_OPEN = T_BAR + CELLS * STEP + 0.25;
const T_C = T_OPEN + 0.5, T_S = T_C + 0.85, T_END = T_S + 0.85;
const SHARDS = [0, 1].map(() => Array.from({ length: 14 }, () => ({ a: r() * Math.PI * 2, d: 6 + Math.floor(r() * 10), s: 30 * (1 + Math.floor(r() * 3)) })));

function intro(t) {
  const fade = t > T_BAR ? clamp(1 - (t - T_BAR) / 0.6) : 1;
  for (const c of FIELD) {
    if (t < 0.05 + c.d * 0.5) continue;
    if (fade < 1 && c.d > fade) continue; // o campo some em degraus quando a barra começa
    const ph = Math.floor((t + c.d * 3) / 0.24) % 4;
    const k = ph === 3 ? 1 - c.k : c.k;
    let dx = 0; if (c.h > 0.75 && Math.floor((t + c.d) / 0.36) % 2) dx = c.h > 0.88 ? 1 : -1;
    ctx.fillStyle = k ? "rgba(0,0,0,0.34)" : "rgba(0,0,0,0.16)";
    ctx.fillRect((c.x + dx) * M, c.y * M, M, M);
  }
  const occ = new Map();
  for (const sn of SNAKES) {
    if (t < sn.t0) continue;
    const head = Math.floor((t - sn.t0) / SPEED);
    for (let i = LEN - 1; i >= 0; i--) {
      const idx = head - i; if (idx < 0 || idx >= sn.pts.length) continue;
      const [x, y] = sn.pts[idx]; const key = x + "," + y;
      occ.set(key, (occ.get(key) || 0) + 1);
      ctx.fillStyle = i === 0 ? sn.head : sn.body;
      ctx.fillRect(x * M, y * M, M, M);
    }
  }
  for (const [key, n] of occ) if (n > 1 && Math.floor(t / 0.06) % 2) { const [x, y] = key.split(",").map(Number); ctx.fillStyle = C.white; ctx.fillRect(x * M, y * M, M, M); }
}

// Barra de carregamento: 10 módulos de margem a margem, enchendo em degraus, com o cursor branco piscando.
function bar(t) {
  const n = Math.min(CELLS, Math.floor((t - T_BAR) / STEP));
  dots(M, BAR_Y + M / 2 - 6, W - M, 12, 12, "rgba(0,0,0,0.34)");
  ctx.fillStyle = C.sage;
  for (let i = 0; i < n; i++) ctx.fillRect(M + i * M, BAR_Y, M * 1.02, M);
  if (n < CELLS && Math.floor(t / 0.1) % 2) { ctx.fillStyle = C.white; ctx.fillRect(M + n * M, BAR_Y, M, M); }
}

function slam(word, f, bg, fg, prev, from, idx) {
  ctx.fillStyle = prev; ctx.fillRect(0, 0, W, H);
  const rows = Math.round(stepq(clamp(f / 0.2), 5) * 5);
  ctx.fillStyle = bg;
  if (from) ctx.fillRect(0, 0, W, rows * ROW); else ctx.fillRect(0, H - rows * ROW, W, rows * ROW);
  if (bg !== C.black) drawSymbol(W / 2, H / 2, ROW / (110 * 1.0408), stepq(clamp(f / 0.45), 10), C.black, 0.1);
  const size = WORD_SIZE(word), cap = size * CAP;
  const ks = clamp((f - 0.05) / 0.5);
  if (ks > 0 && ks < 1) {
    const st = Math.round(stepq(ks, 5) * 5);
    ctx.fillStyle = fg;
    for (const s of SHARDS[idx]) {
      const d = st * s.d * 12;
      const x = Math.round((W / 2 + Math.cos(s.a) * d) / 30) * 30, y = Math.round((H / 2 + Math.sin(s.a) * d) / 30) * 30;
      if (Math.abs(y - H / 2) < cap / 2 + 45 + s.s / 2) continue;
      ctx.fillRect(x - s.s / 2, y - s.s / 2, s.s, s.s);
    }
  }
  const punch = [1.3, 1.1, 1][Math.min(2, Math.floor(f / 0.06))];
  text(word, size, M, H / 2 + cap / 2, fg, punch);
}

function render(t) {
  ctx.fillStyle = C.green; ctx.fillRect(0, 0, W, H);
  if (t < T_OPEN) {
    intro(t);
    if (t >= T_BAR) bar(t);
    return;
  }
  if (t < T_C) {
    // a barra cheia abre em faixas até virar o plano sálvia
    const k = stepq(clamp((t - T_OPEN) / 0.4), 4);
    const h = M + k * (H - M);
    ctx.fillStyle = C.sage; ctx.fillRect(0, BAR_Y + M / 2 - h / 2, W, h);
    if (k < 1) { ctx.fillStyle = C.green; ctx.fillRect(0, BAR_Y + M / 2 - h / 2, M * (1 - k), h); ctx.fillRect(W - M * (1 - k), BAR_Y + M / 2 - h / 2, M * (1 - k), h); }
    return;
  }
  if (t < T_S) { slam("COMING", t - T_C, C.sage, C.green, C.sage, 0, 0); return; }
  if (t < T_END) { slam("SOON", t - T_S, C.black, C.white, C.sage, 1, 1); return; }

  // Assinatura: símbolo no alto, régua e COMING / SOON de margem a margem, alinhados à base.
  const g = t - T_END;
  const cap = SIZE * CAP, lead = cap + SIZE * 0.22;
  const base2 = H - M, base1 = base2 - lead, top = base1 - cap;
  const ruleY = top - M / 2, room = ruleY - M - M / 2;
  const sc = Math.min(room / 920, (W - 2 * M) / 880) * 0.82;
  const e = stepq(clamp((g - (SECONDS - T_END - 0.5)) / 0.5), 5); // saída em faixas, para o loop
  drawSymbol(W / 2, M + room / 2, sc, stepq(inout(clamp(g / 0.9)), 16), C.sage);
  rule(ruleY, stepq(clamp((g - 0.5) / 0.5), 38), C.sage);
  ["COMING", "SOON"].forEach((l, i) => {
    const k = stepq(out3(clamp((g - 0.2 - i * 0.15) / 0.35)), 4);
    const b = [base1, base2][i];
    ctx.save(); ctx.beginPath(); ctx.rect(0, b - cap - 40, W, cap + 60); ctx.clip();
    text(l, SIZE, M, b + (1 - k) * cap * 1.2, i === 1 ? C.white : C.sage);
    ctx.restore();
  });
  // cursor de carregamento piscando ao lado de SOON: ainda não chegou
  if (g > 0.8) {
    const w = ink("SOON", SIZE).w;
    if (Math.floor(g / 0.45) % 2 === 0 && M + w + 30 + cap * 0.32 <= W - M + 1) { ctx.fillStyle = C.sage; ctx.fillRect(M + w + 30, base2 - cap * 0.32, cap * 0.32, cap * 0.32); }
  }
  if (e > 0) { ctx.fillStyle = C.green; ctx.fillRect(0, 0, W, e * H); }
}
document.fonts.load("700 100px N").then(prep);
boot((t) => { if (!SIZE) prep(); render(t); }, SECONDS);
`;
