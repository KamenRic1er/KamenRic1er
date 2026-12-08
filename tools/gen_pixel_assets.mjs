import { writeFileSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { CARD_THEME, MONO, measure, text, icon, esc, wavePath } from './svgkit.mjs';

const OUT = join(process.cwd(), 'assets');
mkdirSync(OUT, { recursive: true });

/* ── pixel engine ─────────────────────────────────────────────────────────── */

const PAL = {
  K: '#0A0A0E', B: '#17181F', G: '#3A3E4B',
  R: '#D62828', D: '#8E1B1B', P: '#F2615C',
  S: '#C9CCD4', W: '#F4F6F8',
  Y: '#FFC300', H: '#FFE082', Z: '#8A6D00',
};

function makeGrid(w, h) {
  return Array.from({ length: h }, () => Array(w).fill('.'));
}
function put(g, x, y, ch) {
  x = Math.round(x); y = Math.round(y);
  if (y >= 0 && y < g.length && x >= 0 && x < g[0].length) g[y][x] = ch;
}
function rectF(g, x, y, w, h, ch) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(g, x + i, y + j, ch);
}
function ellipseF(g, cx, cy, rx, ry, ch) {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x - cx) / rx, dy = (y - cy) / ry;
      if (dx * dx + dy * dy <= 1.0) put(g, x, y, ch);
    }
}
function lineF(g, x0, y0, x1, y1, ch, t = 1) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  for (let i = 0; i <= steps; i++) {
    const p = steps === 0 ? 0 : i / steps;
    const x = Math.round(x0 + (x1 - x0) * p);
    const y = Math.round(y0 + (y1 - y0) * p);
    const o = Math.floor((t - 1) / 2);
    rectF(g, x - o, y - o, t, t, ch);
  }
}
function polyF(g, pts, ch) {
  let minY = Infinity, maxY = -Infinity;
  for (const [, y] of pts) { minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
  for (let y = Math.round(minY); y <= Math.round(maxY); y++) {
    const xs = [];
    for (let i = 0; i < pts.length; i++) {
      const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length];
      if ((y1 <= y && y2 > y) || (y2 <= y && y1 > y)) xs.push(x1 + ((y - y1) / (y2 - y1)) * (x2 - x1));
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(g, x, y, ch);
    }
  }
}
function walkPoly(pts, step) {
  const out = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
    const n = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / step));
    for (let k = 0; k < n; k++) out.push([x1 + ((x2 - x1) * k) / n, y1 + ((y2 - y1) * k) / n]);
  }
  return out;
}
function mirrorX(g) {
  const W = g[0].length;
  for (let y = 0; y < g.length; y++) for (let x = 0; x < W / 2; x++) g[y][W - 1 - x] = g[y][x];
}
function outlineGrid(g, ch = 'K') {
  const H = g.length, W = g[0].length;
  const src = g.map((r) => r.slice());
  const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (src[y][x] === '.') continue;
    if (nb.some(([dx, dy]) => {
      const X = x + dx, Y = y + dy;
      return X < 0 || X >= W || Y < 0 || Y >= H || src[Y][X] === '.';
    })) g[y][x] = ch;
  }
}
function stamp(g, src, ox, oy, scale) {
  for (let y = 0; y < src.length; y++) for (let x = 0; x < src[0].length; x++) {
    const ch = src[y][x];
    if (ch !== '.') rectF(g, ox + x * scale, oy + y * scale, scale, scale, ch);
  }
}
function emitRects(g, pal, cls = {}) {
  const H = g.length, W = g[0].length;
  const used = Array.from({ length: H }, () => Array(W).fill(false));
  const out = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (used[y][x] || g[y][x] === '.') continue;
    const ch = g[y][x];
    let w = 0;
    while (x + w < W && !used[y][x + w] && g[y][x + w] === ch) w++;
    let h = 1;
    outer: while (y + h < H) {
      for (let i = 0; i < w; i++) {
        if (used[y + h][x + i] || g[y + h][x + i] !== ch) break outer;
      }
      h++;
    }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) used[y + j][x + i] = true;
    const c = cls[ch];
    out.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${pal[ch] || '#FF00FF'}"${c ? ` class="${c}"` : ''}/>`);
  }
  return out;
}

/* ── pixel art: Ohma Zi-O inspired rider bust (128x128) ──
   Gold clock dome, spear-tipped clock-hand antennae, huge red compound eyes,
   grille faceplate, gold bead jaw, spiked shoulder wings, diagonal gold sash,
   a cluster of silver clocks on the chest and the Ohma Driver on the belt. */
function buildRider() {
  const body = makeGrid(128, 128);
  let g = makeGrid(128, 128);
  const C = 63.5;
  const HEAD_DY = 4;
  const sym = (pts) => [...pts, ...pts.slice().reverse().map(([x, y]) => [127 - x, y])];
  const mir = (pts) => pts.map(([x, y]) => [127 - x, y]);
  const both = (pts, ch) => { polyF(g, pts, ch); polyF(g, mir(pts), ch); };
  const shrink = (pts, k) => {
    const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
    const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    return pts.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]);
  };

  // helmet: gold rim around a black shell
  polyF(g, sym([[63, 11], [56, 12], [47, 17], [40, 28], [37, 44], [40, 60], [48, 72], [63, 79]]), 'Y');
  polyF(g, sym([[63, 14], [56, 15], [49, 20], [43, 29], [40, 44], [43, 59], [50, 70], [63, 76]]), 'B');

  // carbon-weave dome
  for (let y = 15; y <= 36; y++) for (let x = 40; x <= 88; x++) {
    if (g[y][x] === 'B' && x % 4 < 2 && y % 4 < 2) g[y][x] = 'G';
  }

  // gold clock dials on the dome
  const dial = (cx, cy, r) => {
    ellipseF(g, cx, cy, r, r, 'Y');
    ellipseF(g, cx, cy, r - 1.4, r - 1.4, 'K');
    put(g, Math.round(cx), Math.round(cy), 'H');
  };
  dial(54, 20, 4.4);
  dial(73, 26, 3.2);
  dial(61, 29, 2.4);
  dial(47, 30, 2.4);

  // studs along the upper rim
  for (const [x, y] of walkPoly(sym([[63, 11], [56, 12], [47, 17], [40, 28], [37, 44]]), 6)) {
    const rx = Math.round(x), ry = Math.round(y);
    rectF(g, rx - 1, ry - 1, 3, 3, 'Y');
    put(g, rx, ry, 'H');
  }

  // bead "teeth" along the jaw
  for (const [x, y] of walkPoly(sym([[38, 50], [40, 60], [48, 72], [63, 79]]), 5)) {
    const rx = Math.round(x), ry = Math.round(y);
    rectF(g, rx - 1, ry - 1, 3, 3, 'Y');
    put(g, rx, ry, 'W');
  }

  // clock-hand antennae
  lineF(g, 64, 36, 27, 14, 'Y', 3);
  lineF(g, 64, 35, 27, 13, 'H', 1);
  lineF(g, 39, 27, 44, 19, 'Y', 2);
  polyF(g, [[14, 6], [24, 8], [30, 16], [20, 14]], 'Y');
  polyF(g, [[17, 8], [23, 9], [27, 14], [21, 13]], 'H');

  // compound eye: black socket, red body, shadowed lower edge, faceted highlights
  polyF(g, [[61, 41], [52, 38], [44, 34], [36, 27], [35, 40], [38, 48], [45, 54], [54, 55], [61, 50]], 'K');
  polyF(g, [[60, 42], [52, 39], [45, 36], [38, 30], [37, 40], [39, 47], [45, 52], [54, 53], [60, 49]], 'R');
  for (let y = 27; y <= 56; y++) for (let x = 35; x <= 61; x++) {
    if (g[y][x] === 'R' && g[y + 1][x] === 'K') g[y][x] = 'D';
  }
  for (let y = 27; y <= 56; y++) for (let x = 35; x <= 61; x++) {
    if (g[y][x] === 'R' && (x * 3 + y * 5) % 7 === 0) g[y][x] = 'P';
  }
  rectF(g, 44, 38, 3, 2, 'W');

  // nose ridge
  rectF(g, 61, 41, 6, 19, 'B');
  rectF(g, 63, 41, 2, 15, 'Y');

  // grille faceplate
  polyF(g, sym([[63, 60], [52, 60], [55, 69], [63, 74]]), 'G');
  for (const x of [56, 59, 62, 65, 68, 71]) rectF(g, x, 62, 1, 7, 'K');

  // ear gear
  ellipseF(g, 36, 44, 4, 4, 'Y');
  ellipseF(g, 36, 44, 2, 2, 'Z');

  // hub with the red gem
  ellipseF(g, C, 36, 6, 6, 'Y');
  ellipseF(g, C, 36, 4.2, 4.2, 'K');
  ellipseF(g, C, 36, 2.4, 2.4, 'R');
  put(g, 63, 35, 'P');

  mirrorX(g);
  const head = g;
  g = body;

  // neck and trapezius: wide enough that the head sits on the shoulders
  polyF(g, sym([[63, 66], [52, 68], [40, 88], [63, 88]]), 'B');

  // torso
  both([[63, 86], [46, 86], [30, 104], [25, 128], [63, 128]], 'B');
  lineF(g, 52, 90, 63, 101, 'Y', 2);
  lineF(g, 75, 90, 64, 101, 'Y', 2);
  rectF(g, 63, 101, 2, 10, 'Z');

  // spiked shoulder wings
  [[[20, 96], [4, 72], [18, 86]], [[22, 102], [3, 90], [17, 95]], [[24, 108], [8, 112], [19, 103]]].forEach((f) => {
    both(f, 'Y');
    both(shrink(f, 0.68), 'B');
  });

  // pauldrons
  both([[18, 100], [28, 88], [44, 84], [50, 92], [46, 104], [26, 110]], 'Y');
  both([[21, 100], [30, 90], [43, 87], [47, 93], [44, 102], [27, 107]], 'B');
  lineF(g, 28, 89, 44, 85, 'H', 1);

  // collar: a dark gold chevron that follows the jaw line
  polyF(g, [[45, 77], [63, 85], [82, 77], [84, 81], [63, 89], [43, 81]], 'Z');
  lineF(g, 46, 78, 62, 85, 'Y', 1);
  lineF(g, 81, 78, 65, 85, 'Y', 1);

  // cluster of silver clocks on the chest
  [[40, 97], [50, 93], [47, 104], [37, 106]].forEach(([cx, cy]) => {
    ellipseF(g, cx, cy, 5, 5, 'S');
    ellipseF(g, cx, cy, 3.6, 3.6, 'K');
    put(g, cx, cy, 'W');
    lineF(g, cx, cy, cx + 2, cy - 2, 'W', 1);
  });

  // diagonal gold sash: right shoulder down to the left hip
  const A = [92, 84], B = [48, 118];
  const dx = B[0] - A[0], dy = B[1] - A[1];
  const len = Math.hypot(dx, dy);
  const px = (-dy / len) * 4.5, py = (dx / len) * 4.5;
  polyF(g, [[A[0] + px, A[1] + py], [A[0] - px, A[1] - py], [B[0] - px, B[1] - py], [B[0] + px, B[1] + py]], 'Y');
  lineF(g, A[0] + px, A[1] + py, B[0] + px, B[1] + py, 'H', 1);
  for (let t = 0.12; t < 1; t += 0.13) {
    const cx = A[0] + dx * t, cy = A[1] + dy * t;
    lineF(g, cx - px, cy - py, cx + px, cy + py, 'Z', 1);
  }

  // belt + Ohma Driver
  rectF(g, 26, 108, 75, 6, 'Y');
  rectF(g, 26, 108, 75, 1, 'H');
  polyF(g, [[46, 101], [39, 109], [46, 117]], 'Y');
  polyF(g, [[81, 101], [88, 109], [81, 117]], 'Y');
  ellipseF(g, C, 109, 17, 9, 'Y');
  ellipseF(g, C, 109, 14, 6.5, 'Z');
  rectF(g, 53, 105, 21, 8, 'K');
  rectF(g, 55, 107, 17, 4, 'R');
  for (const x of [56, 59, 62, 65, 68]) put(g, x, 108, 'P');

  stamp(g, head, 0, HEAD_DY, 1);

  outlineGrid(g);
  return g;
}

/* ── pixel art: clock ring that turns behind the portrait ── */
function buildClockRing() {
  const S = 56, C = 28;
  const g = makeGrid(S, S);
  ellipseF(g, C, C, 27, 27, 'Y');
  ellipseF(g, C, C, 24.5, 24.5, '.');
  for (let a = 0; a < 360; a += 15) {
    const rad = ((a - 90) * Math.PI) / 180;
    const major = a % 90 === 0;
    const r1 = major ? 19 : 21.5, r2 = 23.5;
    lineF(g, C + r1 * Math.cos(rad), C + r1 * Math.sin(rad), C + r2 * Math.cos(rad), C + r2 * Math.sin(rad), major ? 'H' : 'Y', 1);
  }
  return g;
}

const RIDER_CLS = { R: 'eye', P: 'eye' };

function riderLayers() {
  const rider = emitRects(buildRider(), PAL, RIDER_CLS);
  const ringG = makeGrid(128, 128);
  stamp(ringG, buildClockRing(), 64 - 28 * 2, 64 - 28 * 2, 2);
  const ring = emitRects(ringG, { Y: PAL.Y, H: PAL.H });
  return { rider, ring };
}

const PIXEL_CSS = `@keyframes eyeGlow{0%,100%{opacity:1}50%{opacity:.55}}
@keyframes tick{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
.eye{animation:eyeGlow 2.6s ease-in-out infinite}
.ring{transform-box:view-box;transform-origin:64px 64px;animation:tick 180s linear infinite}`;

/* ── portrait card: pixel rider on a rounded dark plate ── */
function portraitSvg() {
  const { rider, ring } = riderLayers();
  return `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 128 128" role="img" aria-label="Pixel Ohma Zi-O Kamen Rider portrait">
<defs>
<linearGradient id="pbg" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="#141722"/><stop offset="1" stop-color="#231520"/>
</linearGradient>
<pattern id="pdots" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="1" height="1" fill="#FFFFFF" opacity="0.07"/></pattern>
<pattern id="pscan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#000000" opacity="0.16"/></pattern>
<radialGradient id="phalo" cx="50%" cy="46%" r="54%">
<stop offset="0" stop-color="#FFB300" stop-opacity="0.42"/><stop offset="100%" stop-color="#FFB300" stop-opacity="0"/>
</radialGradient>
<linearGradient id="pframe" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="#FFC300"/><stop offset="1" stop-color="#E63946"/>
</linearGradient>
<filter id="pglow" x="-20%" y="-20%" width="140%" height="140%">
<feGaussianBlur stdDeviation="1.1" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
</filter>
<clipPath id="pround"><rect width="128" height="128" rx="16"/></clipPath>
</defs>
<style>
${PIXEL_CSS}</style>
<g clip-path="url(#pround)">
<rect width="128" height="128" fill="url(#pbg)"/>
<rect width="128" height="128" fill="url(#pdots)"/>
<ellipse cx="64" cy="60" rx="62" ry="62" fill="url(#phalo)"/>
<g class="ring" opacity="0.45" shape-rendering="crispEdges">${ring.join('')}</g>
<g filter="url(#pglow)" shape-rendering="crispEdges">${rider.join('')}</g>
<rect width="128" height="128" fill="url(#pscan)"/>
</g>
<rect x="0.8" y="0.8" width="126.4" height="126.4" rx="15.4" fill="none" stroke="url(#pframe)" stroke-width="1.6"/>
</svg>`;
}

/* ── square avatar (rendered to PNG for the GitHub profile picture) ── */
function avatarSvg() {
  const { rider, ring } = riderLayers();
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 128 128" role="img" aria-label="Pixel Ohma Zi-O avatar">
<defs>
<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#0A0B0F"/><stop offset="1" stop-color="#161822"/>
</linearGradient>
<pattern id="dots" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="1" height="1" fill="#8B90A0" opacity="0.16"/></pattern>
<pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#000" opacity="0.3"/></pattern>
<radialGradient id="vig" cx="50%" cy="45%" r="70%">
<stop offset="55%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity="0.6"/>
</radialGradient>
<radialGradient id="halo" cx="50%" cy="50%" r="50%">
<stop offset="0" stop-color="#FFB300" stop-opacity="0.35"/><stop offset="100%" stop-color="#FFB300" stop-opacity="0"/>
</radialGradient>
<filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
<feGaussianBlur stdDeviation="1.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
</filter>
</defs>
<style>
${PIXEL_CSS}</style>
<rect width="128" height="128" fill="url(#bg)"/>
<rect width="128" height="128" fill="url(#dots)"/>
<ellipse cx="64" cy="64" rx="62" ry="62" fill="url(#halo)"/>
<g class="ring" opacity="0.5" shape-rendering="crispEdges">${ring.join('')}</g>
<g filter="url(#glow)" shape-rendering="crispEdges">${rider.join('')}</g>
<rect width="128" height="128" fill="url(#scan)"/>
<rect width="128" height="128" fill="url(#vig)"/>
</svg>`;
}

/* ── waving gradient bands ────────────────────────────────────────────────── */

function twinkles(count, w, h) {
  let seed = 20261208;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let out = '';
  for (let i = 0; i < count; i++) {
    const x = Math.round(rnd() * w);
    const y = Math.round(rnd() * h);
    const r = Math.round((0.9 + rnd() * 1.5) * 10) / 10;
    const dur = Math.round((2.2 + rnd() * 2.6) * 10) / 10;
    const delay = Math.round(rnd() * 40) / 10;
    out += `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFFFFF" opacity="0.75" style="animation-duration:${dur}s;animation-delay:-${delay}s"/>`;
  }
  return out;
}

function band({ w, h, top, bottom, closeY, layers, particles }) {
  const spans = layers.map((l) => ({ ...l, span: Math.ceil((w + l.period) / l.period) * l.period }));
  const css = spans
    .map((l, i) => `@keyframes drift${i}{from{transform:translateX(0)}to{transform:translateX(-${l.period}px)}}`)
    .join('\n');
  const body = spans
    .map((l, i) => {
      const d = wavePath(l.y, l.amp, l.period, l.span, closeY);
      const fill = i === 0 ? 'url(#band)' : '#FFFFFF';
      const op = i === 0 ? '' : ` opacity="${l.op}"`;
      return `<path class="d${i}" d="${d}" fill="${fill}"${op}/>`;
    })
    .join('\n');
  const style = spans
    .map((l, i) => `.d${i}{animation:drift${i} ${l.dur}s linear infinite}`)
    .join('\n');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(particles.label)}">
<defs>
<linearGradient id="band" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="${top[0]}"/><stop offset="0.55" stop-color="${top[1]}"/><stop offset="1" stop-color="${bottom}"/>
</linearGradient>
<filter id="soft" x="-10%" y="-40%" width="120%" height="180%">
<feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#3A0510" flood-opacity="0.45"/>
</filter>
</defs>
<style>
${css}
${style}
@keyframes twinkle{0%,100%{opacity:.15}50%{opacity:.85}}
circle{animation-name:twinkle;animation-iteration-count:infinite;animation-timing-function:ease-in-out}
</style>
${body}
${particles.extra}
</svg>`;
}

function headerSvg() {
  const W = 1200, H = 250;
  const TITLE = 'KAMEN RIC1ER';
  const SUB = 'BACKEND DEVELOPER · JAVA / SPRING / VUE';
  const subW = measure(SUB, 16, 600, 4);
  const svg = band({
    w: W,
    h: H,
    top: ['#8E0E24', '#D62828'],
    bottom: '#FF9E1B',
    closeY: 0,
    layers: [
      { y: 200, amp: 18, period: 400, dur: 26 },
      { y: 176, amp: 12, period: 480, dur: 18, op: 0.1 },
      { y: 216, amp: 12, period: 320, dur: 12, op: 0.12 },
    ],
    particles: {
      label: 'Kamen Ric1er - backend developer, Java / Spring / Vue',
      extra: `${twinkles(28, W, 170)}
<g filter="url(#soft)">
${text(TITLE, { x: W / 2, y: 108, size: 60, weight: 800, fill: '#FFFFFF', anchor: 'middle', ls: 3 })}
</g>
${text(SUB, { x: W / 2, y: 150, size: 16, weight: 600, fill: '#FFFFFF', anchor: 'middle', ls: 4, opacity: 0.94 })}
<line x1="${W / 2 - subW / 2 - 58}" y1="144" x2="${W / 2 - subW / 2 - 22}" y2="144" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.6"/>
<line x1="${W / 2 + subW / 2 + 22}" y1="144" x2="${W / 2 + subW / 2 + 58}" y2="144" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.6"/>`,
    },
  });
  return svg;
}

function footerSvg() {
  const W = 1200, H = 110;
  return band({
    w: W,
    h: H,
    top: ['#FF9E1B', '#D62828'],
    bottom: '#8E0E24',
    closeY: H,
    layers: [
      { y: 34, amp: 14, period: 400, dur: 24 },
      { y: 52, amp: 10, period: 480, dur: 17, op: 0.1 },
      { y: 20, amp: 10, period: 320, dur: 13, op: 0.12 },
    ],
    particles: { label: '', extra: '' },
  });
}

/* ── typing line ──────────────────────────────────────────────────────────── */

const TYPING_LINES = [
  'Backend developer - Java / Spring / Vue',
  'Building services, reading JDK source',
  'Rider of the JVM - if it compiles, it rides',
];

function typingSvg(th) {
  const W = 760, H = 46, size = 20, adv = size * 0.6;
  const T = 12, slot = T / TYPING_LINES.length, typeDur = 1.4;
  const pct = (s) => (s / T).toFixed(4);
  let defs = '';
  let body = '';
  TYPING_LINES.forEach((line, k) => {
    const n = [...line].length;
    const full = n * adv;
    const x0 = Math.round((W - full) / 2);
    const start = k * slot;
    const step = typeDur / n;
    const widths = [0];
    const times = [0];
    for (let i = 1; i <= n; i++) {
      widths.push(i * adv);
      times.push(pct(start + i * step));
    }
    const keyTimes = times.join(';');
    defs += `<clipPath id="clip${k}"><rect x="${x0}" y="0" width="0" height="${H}"><animate attributeName="width" calcMode="discrete" values="${widths.join(';')}" keyTimes="${keyTimes}" dur="${T}s" repeatCount="indefinite"/></rect></clipPath>`;
    const show =
      k === 0
        ? `<animate attributeName="opacity" calcMode="discrete" values="1;0" keyTimes="0;${pct(slot)}" dur="${T}s" repeatCount="indefinite"/>`
        : `<animate attributeName="opacity" calcMode="discrete" values="0;1;0" keyTimes="0;${pct(start)};${pct(start + slot)}" dur="${T}s" repeatCount="indefinite"/>`;
    body += `<g opacity="${k === 0 ? 1 : 0}">
${show}
<g clip-path="url(#clip${k})">${text(line, { x: x0, y: 30, size, weight: 600, fill: th.text, family: MONO })}</g>
<rect x="${x0}" y="9" width="10" height="24" rx="2" fill="${th.accentA}">
<animate attributeName="x" calcMode="discrete" values="${widths.map((w) => x0 + w).join(';')}" keyTimes="${keyTimes}" dur="${T}s" repeatCount="indefinite"/>
<animate attributeName="opacity" calcMode="discrete" values="1;0" dur="0.7s" repeatCount="indefinite"/>
</rect>
</g>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Typing animation: ${esc(TYPING_LINES.join(' / '))}">
<defs>
${defs}</defs>
${body}
</svg>`;
}

/* ── pill badges ──────────────────────────────────────────────────────────── */

function badgeSvg({ label, iconName, from, to }) {
  const H = 34, size = 13, ls = 1.4;
  const W = Math.round(60 + measure(label, size, 700, ls));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">
<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs>
<rect width="${W}" height="${H}" rx="9" fill="url(#bg)"/>
${icon(iconName, 16, 9, 16, '#FFFFFF')}
${text(label, { x: 40, y: 22, size, weight: 700, fill: '#FFFFFF', ls })}
</svg>`;
}

function main() {
  writeFileSync(join(OUT, 'header.svg'), headerSvg());
  writeFileSync(join(OUT, 'footer.svg'), footerSvg());
  writeFileSync(join(OUT, 'portrait.svg'), portraitSvg());
  writeFileSync(join(OUT, 'avatar.svg'), avatarSvg());
  writeFileSync(join(OUT, 'badge-email.svg'), badgeSvg({ label: 'EMAIL', iconName: 'mail', from: '#E63946', to: '#FF8A3D' }));
  writeFileSync(join(OUT, 'badge-github.svg'), badgeSvg({ label: 'GITHUB', iconName: 'github', from: '#30363D', to: '#6E7681' }));
  for (const mode of ['dark', 'light']) {
    writeFileSync(join(OUT, `typing-${mode}.svg`), typingSvg(CARD_THEME[mode]));
  }
  console.log('generated header, footer, portrait, avatar, badges and typing line');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
