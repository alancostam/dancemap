import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { copy } from "@/lib/copy";
import { BRAND } from "@/lib/brand";
import { getEventBySlug } from "@/lib/data";
import { cityLine, dateStamp } from "@/lib/event-format";
import { LOGO_VIEWBOX, STROKE_TRANSFORM, SYMBOL_PATH, SYMBOL_STROKE, TEXT_PATH } from "@/lib/logo-path";
import { SITE_DOMAIN } from "@/lib/site";

/** Duração da animação do story, em segundos. */
const STORY_SECONDS = 22;

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/**
 * Story animado (1080×1920, 22 s): página com uma linha do tempo determinística.
 * Abre como prévia em loop no navegador; com ?capture=1, fica parada e o script
 * scripts/story-video.mjs percorre os quadros (window.__setTime) e gera o MP4.
 */
export async function GET(_req: Request, ctx: RouteContext<"/evento/[slug]/story/animado">) {
  const { slug } = await ctx.params;
  const e = await getEventBySlug(slug);
  if (!e) return new Response("Evento não encontrado", { status: 404 });

  const dir = join(process.cwd(), "assets/fonts");
  const [regular, bold] = await Promise.all([
    readFile(join(dir, "NimbusSans-Regular.otf")),
    readFile(join(dir, "NimbusSans-Bold.otf")),
  ]);

  const { day, detail } = dateStamp(e, null);
  const title = e.title.toUpperCase();
  const titleSize = title.length > 42 ? 56 : title.length > 26 ? 64 : 76;
  const data = {
    seconds: STORY_SECONDS,
    lineup: e.lineup.map((a) => a.toUpperCase()),
    image: e.image_url,
    seed: e.slug.length * 7 + 3,
    colors: BRAND,
  };

  const html = `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="robots" content="noindex">
<title>${esc(e.title)} · Story</title>
<style>
@font-face { font-family: N; src: url(data:font/otf;base64,${regular.toString("base64")}) format("opentype"); font-weight: 400; }
@font-face { font-family: N; src: url(data:font/otf;base64,${bold.toString("base64")}) format("opentype"); font-weight: 700; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: 1080px; height: 1920px; overflow: hidden; background: ${BRAND.green}; }
body { font-family: N, sans-serif; color: ${BRAND.white}; -webkit-font-smoothing: antialiased; }
#stage { position: relative; width: 1080px; height: 1920px; }
#fx { position: absolute; inset: 0; z-index: 3; pointer-events: none; }
#col { position: absolute; inset: 0; padding: 210px 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.w { width: var(--fw); }
#head { display: flex; justify-content: space-between; align-items: flex-end; }
#domain { font-size: 24px; letter-spacing: 2px; color: ${BRAND.sage}; }
#rule { height: 0; border-top: 3px dotted ${BRAND.sage}; opacity: .6; margin: 26px 0 32px; transform-origin: left; }
#art { position: relative; width: var(--aw); height: var(--fh); overflow: hidden; align-self: center; }
#art img, #art .fb { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.fb { background: ${BRAND.sage}; color: ${BRAND.green}; display: flex; flex-direction: column; justify-content: flex-end; padding: 44px; }
.fb b { font-size: 220px; line-height: .85; letter-spacing: -6px; }
#date { display: flex; flex-wrap: wrap; gap: 10px 24px; align-items: flex-end; justify-content: space-between; margin-top: 30px; padding-bottom: 14px; border-bottom: 3px dotted rgba(184,198,161,.6); }
#day { white-space: nowrap; font-size: 104px; line-height: .8; letter-spacing: -3px; color: ${BRAND.sage}; text-transform: uppercase; }
#detail { white-space: nowrap; padding-bottom: 4px; font-size: 26px; letter-spacing: 2px; text-transform: uppercase; }
#title { font-size: ${titleSize}px; font-weight: 700; line-height: .95; letter-spacing: -1px; margin-top: 22px; }
#title span { display: block; }
#city { font-size: 30px; font-weight: 700; color: ${BRAND.sage}; margin-top: 14px; }
#lineup { position: relative; height: 44px; margin-top: 18px; overflow: hidden; }
#lineup div { position: absolute; left: 0; top: 0; white-space: nowrap; font-size: 30px; }
#lineup i { font-style: normal; color: ${BRAND.sage}; }
#cta { white-space: nowrap; display: flex; justify-content: space-between; align-items: center; margin-top: 32px; background: ${BRAND.white}; color: ${BRAND.black}; font-size: 34px; font-weight: 700; padding: 26px 36px; }
#arrow { display: inline-block; }
</style></head>
<body><div id="stage">
<div id="col">
  <div id="head" class="w">
    <svg id="logo" viewBox="${LOGO_VIEWBOX}" width="280" height="${Math.round((280 * 920) / 3396)}">
      <mask id="m" maskUnits="userSpaceOnUse"><path id="stroke" d="${SYMBOL_STROKE}" transform="${STROKE_TRANSFORM}" pathLength="1" fill="none" stroke="#fff" stroke-width="110" stroke-linecap="square" stroke-dasharray="1" stroke-dashoffset="1"/></mask>
      <path fill="${BRAND.sage}" d="${SYMBOL_PATH}" mask="url(#m)"/>
      <path id="ltext" fill="${BRAND.sage}" fill-rule="evenodd" d="${TEXT_PATH}" opacity="0"/>
    </svg>
    <span id="domain">${esc(e.is_demo ? copy.demo.badge.toUpperCase() : SITE_DOMAIN.replace(/^www\./, "").toUpperCase())}</span>
  </div>
  <div id="rule" class="w"></div>
  <div id="art">${
    e.image_url
      ? `<img id="img" src="${esc(e.image_url)}" alt="">`
      : `<div class="fb"><b>${esc(day.split(/[ –]/)[0])}</b></div>`
  }</div>
  <div id="date" class="w"><span id="day">${esc(day)}</span><span id="detail">${esc(detail)}</span></div>
  <div id="title" class="w">${esc(title)}</div>
  <div id="city" class="w">${esc(cityLine(e).toUpperCase())}</div>
  <div id="lineup" class="w"></div>
  <div id="cta" class="w"><span>${esc(copy.story.cta.toUpperCase())}</span><span id="arrow">→</span></div>
</div>
<canvas id="fx" width="1080" height="1920"></canvas>
</div>
<script>
const D = ${JSON.stringify(data)};
${STORY_SCRIPT}
</script></body></html>`;

  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex" },
  });
}

/** Linha do tempo do story (roda no navegador). Tudo é função de t: mesmo quadro sempre. */
const STORY_SCRIPT = String.raw`
const $ = (id) => document.getElementById(id);
const clamp = (v) => Math.max(0, Math.min(1, v));
const p = (t, a, d) => clamp((t - a) / d);
const out3 = (x) => 1 - Math.pow(1 - x, 3);
const inout = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const stepq = (x, n) => Math.floor(x * n) / n; // movimento em degraus (pixel)
function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 10000) / 10000; }; }
const C = D.colors;
const ctx = $("fx").getContext("2d");

// Flyer: cabe em 720×760 mantendo a proporção (a coluna de texto acompanha a largura dele, mínimo 640).
function layout(nw, nh) {
  const s = Math.min(720 / nw, 760 / nh);
  const fw = Math.round(nw * s), fh = Math.round(nh * s);
  document.documentElement.style.setProperty("--fw", Math.max(fw, 640) + "px");
  document.documentElement.style.setProperty("--aw", fw + "px");
  document.documentElement.style.setProperty("--fh", fh + "px");
}

// Título quebrado em linhas (cada uma entra separada).
function splitTitle() {
  const el = $("title"); const words = el.textContent.split(" ");
  el.innerHTML = words.map((w) => "<span style='display:inline'>" + w + " </span>").join("");
  const spans = [...el.children]; const lines = []; let top = null;
  spans.forEach((s) => { if (s.offsetTop !== top) { lines.push([]); top = s.offsetTop; } lines[lines.length - 1].push(s.textContent); });
  el.innerHTML = lines.map((l) => "<span>" + l.join("").trim() + "</span>").join("");
}

// Line-up em grupos que cabem numa linha (até 3 nomes), que se revezam.
const groups = [];
function buildLineup() {
  const box = $("lineup"); const max = box.clientWidth;
  const probe = document.createElement("div"); box.appendChild(probe);
  let cur = [];
  for (const name of D.lineup) {
    probe.innerHTML = [...cur, name].join(" <i>/</i> ");
    if (cur.length && (cur.length >= 3 || probe.offsetWidth > max)) { groups.push(cur); cur = [name]; }
    else cur.push(name);
  }
  if (cur.length) groups.push(cur);
  box.innerHTML = groups.map((g) => "<div>" + g.join(" <i>/</i> ") + "</div>").join("");
}

// Faixas de pixel (mesma lógica do story estático, agora com corrente e saltos).
const CELL = 40, COLS = 27, ROWS = 5;
function band(seed, fade) {
  const r = rng(seed); const cells = [];
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const t = fade === "up" ? y / (ROWS - 1) : 1 - y / (ROWS - 1);
    if (r() < 0.38 * (0.08 + 0.92 * Math.pow(t, 1.4))) cells.push({ x, y, k: r() < 0.7 ? 0 : 1, h: r(), d: r() });
    else r();
  }
  return cells;
}
const TOP = band(11, "down"), BOTTOM = band(29, "up");
const TONES = [[C.sage, 0.28], [C.black, 0.4]];
function drawBand(cells, oy, fade, t) {
  for (const c of cells) {
    const edge = fade === "down" ? c.y : ROWS - 1 - c.y;
    const appear = 0.1 + c.x * 0.03 + edge * 0.06 + c.d * 0.2;
    if (t < appear) continue;
    // Corrente: faixa diagonal que atravessa da esquerda para a direita a cada 5 s.
    const ph = (((t - (COLS - c.x) * 0.1 - edge * 0.2) / 5) % 1 + 1) % 1;
    let k = c.k, on = true;
    if (ph > 0.6 && ph < 0.68) k = 1 - k; else if (ph >= 0.68 && ph < 0.74) on = false;
    if (!on) continue;
    let dx = 0, dy = 0;
    if (c.h > 0.85) { // alguns módulos saltam uma casa e voltam
      const hp = (((t + c.d * 7) / (4 + c.d * 3)) % 1);
      if (hp > 0.35 && hp < 0.65) { dx = c.h > 0.93 ? -1 : 1; dy = c.d > 0.6 ? (fade === "down" ? 1 : -1) : 0; }
    }
    const [col, op] = TONES[k];
    ctx.globalAlpha = op; ctx.fillStyle = col;
    ctx.fillRect((c.x + dx) * CELL, oy + (c.y + dy) * CELL, CELL, CELL);
  }
  ctx.globalAlpha = 1;
}

let ART = null, REVEAL = [], SNAKE = [];
function measure() {
  const a = $("art").getBoundingClientRect();
  ART = { x: a.left, y: a.top, w: a.width, h: a.height };
  // Revelação do flyer: blocos em diagonal, com ordem um pouco embaralhada.
  const r = rng(D.seed); const n = 8; const bw = ART.w / n; const m = Math.ceil(ART.h / bw);
  REVEAL = [];
  for (let y = 0; y < m; y++) for (let x = 0; x < n; x++) REVEAL.push({ x: ART.x + x * bw, y: ART.y + y * bw, s: bw, o: (x + y) * 0.05 + r() * 0.18 });
  // Cobra: contorno do flyer em casas de 20 px, a 16 px da borda.
  const g = 20, pad = 16; const x0 = ART.x - pad - g, y0 = ART.y - pad - g;
  const cw = Math.round((ART.w + 2 * pad + 2 * g) / g), ch = Math.round((ART.h + 2 * pad + 2 * g) / g);
  SNAKE = [];
  for (let i = 0; i < cw; i++) SNAKE.push([x0 + i * g, y0]);
  for (let j = 1; j < ch; j++) SNAKE.push([x0 + (cw - 1) * g, y0 + j * g]);
  for (let i = cw - 2; i >= 0; i--) SNAKE.push([x0 + i * g, y0 + (ch - 1) * g]);
  for (let j = ch - 2; j > 0; j--) SNAKE.push([x0, y0 + j * g]);
}

function render(t) {
  ctx.clearRect(0, 0, 1080, 1920);
  drawBand(TOP, 0, "down", t);
  drawBand(BOTTOM, 1920 - ROWS * CELL, "up", t);

  // Logo: o traço se desenha, o texto entra depois.
  $("stroke").setAttribute("stroke-dashoffset", String(1 - inout(p(t, 0.5, 1.1))));
  const lt = out3(p(t, 1.35, 0.5));
  $("ltext").setAttribute("opacity", String(lt));
  $("domain").style.opacity = String(p(t, 1.6, 0.5));
  $("rule").style.transform = "scaleX(" + stepq(out3(p(t, 1.2, 0.8)), 12) + ")";

  // Flyer: blocos verdes cobrem a arte e saem em diagonal; antes de sair, piscam em sálvia.
  const img = $("img");
  if (img) img.style.transform = "scale(" + (1 + 0.04 * clamp((t - 3) / 17)) + ")";
  if (ART) for (const b of REVEAL) {
    const at = 1.7 + b.o;
    if (t >= at + 0.12) continue;
    ctx.fillStyle = t >= at ? C.sage : C.green;
    ctx.fillRect(b.x, b.y, b.s + 1, b.s + 1);
  }

  // Cobra de pixels contornando o flyer (a partir de 3,6 s).
  if (ART && t > 3.6) {
    const N = SNAKE.length, L = 16; const head = Math.floor((t - 3.6) * 22);
    for (let i = 0; i < L; i++) {
      const idx = head - i; if (idx < 0) continue;
      const [x, y] = SNAKE[idx % N];
      // Módulos separados (lê como pixel); a cauda some em degraus.
      ctx.globalAlpha = i === 0 ? 1 : i > L - 5 ? 0.45 : 1; ctx.fillStyle = i === 0 ? C.white : C.sage;
      ctx.fillRect(x + 2, y + 2, 16, 16);
    }
    ctx.globalAlpha = 1;
  }

  // Data, título, cidade: entram de baixo, em sequência.
  const rise = (el, a, d, dist) => { const k = out3(p(t, a, d)); el.style.opacity = String(k); el.style.transform = "translateY(" + (1 - k) * dist + "px)"; };
  rise($("day"), 2.7, 0.6, 50);
  rise($("detail"), 2.95, 0.5, 30);
  $("date").style.borderBottomColor = "rgba(184,198,161," + 0.6 * p(t, 2.9, 0.4) + ")";
  [...$("title").children].forEach((s, i) => rise(s, 3.1 + i * 0.14, 0.6, 60));
  rise($("city"), 3.6, 0.5, 30);

  // Line-up: grupos de 3 nomes se revezam a cada 2,8 s.
  const kids = [...$("lineup").children];
  kids.forEach((el, i) => {
    let o = 0, y = 44;
    if (t >= 4.1) {
      if (kids.length === 1) { const k = out3(p(t, 4.1, 0.5)); o = k; y = (1 - k) * 44; }
      else {
        const slot = 2.8, local = t - 4.1, cur = Math.floor(local / slot) % kids.length, f = local % slot;
        if (i === cur) { const k = out3(clamp(f / 0.45)); const ex = clamp((f - (slot - 0.35)) / 0.35); o = k * (1 - ex); y = (1 - k) * 44 - ex * 44; }
      }
    }
    el.style.opacity = String(o); el.style.transform = "translateY(" + y + "px)";
  });

  // CTA entra e a seta dá um passo para a direita a cada 2 s.
  rise($("cta"), 4.4, 0.6, 80);
  const ap = ((t - 5) % 2 + 2) % 2;
  $("arrow").style.transform = "translateX(" + (t > 5 && ap < 0.5 ? 10 : 0) + "px)";
}

window.__setTime = (t) => render(t);
window.__seconds = D.seconds;

async function start() {
  const img = $("img");
  if (img) { await img.decode().catch(() => {}); layout(img.naturalWidth || 4, img.naturalHeight || 5); } else layout(4, 5);
  await document.fonts.ready;
  splitTitle(); buildLineup(); measure();
  render(0);
  window.__ready = true;
  if (!new URLSearchParams(location.search).has("capture")) {
    const t0 = performance.now();
    const loop = (now) => { render(((now - t0) / 1000) % D.seconds); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
}
start();
`;
