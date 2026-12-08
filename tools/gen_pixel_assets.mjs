import { writeFileSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';

const OUT = join(process.cwd(), 'assets');
mkdirSync(OUT, { recursive: true });

const THEMES = {
  dark: {
    bgA: '#0A0B0F', bgB: '#161822', dot: '#8B90A0', dotOp: 0.16,
    K: '#0A0A0E', R: '#D62828', D: '#8E1B1B', P: '#F2615C',
    S: '#C9CCD4', s: '#8F939D', W: '#F4F6F8', G: '#34343E',
    E: '#FFD23F', O: '#FF9E1B', Y: '#FFC300',
    H: '#FFE082', Z: '#8A6D00', V: '#FF2E88', J: '#2E3240',
    C: '#ECECEA', M: '#E63946', F: '#FFC300',
    T: '#9AA0AE', U: '#FFC300',
    chipBg: '#14151B', chipText: '#F2F2EE',
    scan: '#000000', scanOp: 0.34,
    vig: '#000000', vigOp: 0.6,
    glow: '#FFB300', glowStd: 5, glowOp: 1,
    ghostA: '#00E5FF', ghostB: '#FF2E63', ghostOp: 0.55,
    heading: '#FFC300', cursor: '#E63946',
  },
  light: {
    bgA: '#FBF8F1', bgB: '#F0EBDD', dot: '#B9B3A4', dotOp: 0.3,
    K: '#1A1A1F', R: '#C8102E', D: '#8A1420', P: '#E4574F',
    S: '#9AA0AC', s: '#6E737E', W: '#FFFFFF', G: '#4A4E58',
    E: '#FFC300', O: '#FF9E1B', Y: '#B26B00',
    H: '#F5C542', Z: '#8A6D00', V: '#E4006E', J: '#2E3138',
    C: '#222226', M: '#C8102E', F: '#C8102E',
    T: '#7A8090', U: '#B26B00',
    chipBg: '#FFFFFF', chipText: '#1A1A1F',
    scan: '#5A3A10', scanOp: 0.1,
    vig: '#5A3A10', vigOp: 0.2,
    glow: '#E4574F', glowStd: 2.5, glowOp: 0.45,
    ghostA: '#00A6C0', ghostB: '#FF2E63', ghostOp: 0.28,
    heading: '#C8102E', cursor: '#B26B00',
  },
};

const CLASS = { E: 'eye', F: 'blink', T: 'tw', U: 'tw2', V: 'eye' };

const FONT = {
  ' ': ['00000','00000','00000','00000','00000','00000','00000'],
  'A': ['01110','10001','10001','11111','10001','10001','10001'],
  'B': ['11110','10001','10001','11110','10001','10001','11110'],
  'C': ['01110','10001','10000','10000','10000','10001','01110'],
  'D': ['11110','10001','10001','10001','10001','10001','11110'],
  'E': ['11111','10000','10000','11110','10000','10000','11111'],
  'F': ['11111','10000','10000','11110','10000','10000','10000'],
  'G': ['01110','10001','10000','10111','10001','10001','01111'],
  'H': ['10001','10001','10001','11111','10001','10001','10001'],
  'I': ['11111','00100','00100','00100','00100','00100','11111'],
  'J': ['00111','00010','00010','00010','00010','10010','01100'],
  'K': ['10001','10010','10100','11000','10100','10010','10001'],
  'L': ['10000','10000','10000','10000','10000','10000','11111'],
  'M': ['10001','11011','10101','10101','10001','10001','10001'],
  'N': ['10001','11001','10101','10011','10001','10001','10001'],
  'O': ['01110','10001','10001','10001','10001','10001','01110'],
  'P': ['11110','10001','10001','11110','10000','10000','10000'],
  'Q': ['01110','10001','10001','10001','10101','10010','01101'],
  'R': ['11110','10001','10001','11110','10100','10010','10001'],
  'S': ['01111','10000','10000','01110','00001','00001','11110'],
  'T': ['11111','00100','00100','00100','00100','00100','00100'],
  'U': ['10001','10001','10001','10001','10001','10001','01110'],
  'V': ['10001','10001','10001','10001','10001','01010','00100'],
  'W': ['10001','10001','10001','10101','10101','10101','01010'],
  'X': ['10001','10001','01010','00100','01010','10001','10001'],
  'Y': ['10001','10001','01010','00100','00100','00100','00100'],
  'Z': ['11111','00001','00010','00100','01000','10000','11111'],
  '0': ['01110','10001','10011','10101','11001','10001','01110'],
  '1': ['00100','01100','00100','00100','00100','00100','01110'],
  '2': ['01110','10001','00001','00010','00100','01000','11111'],
  '3': ['11110','00001','00001','01110','00001','00001','11110'],
  '4': ['00010','00110','01010','10010','11111','00010','00010'],
  '5': ['11111','10000','11110','00001','00001','10001','01110'],
  '6': ['00110','01000','10000','11110','10001','10001','01110'],
  '7': ['11111','00001','00010','00100','01000','01000','01000'],
  '8': ['01110','10001','10001','01110','10001','10001','01110'],
  '9': ['01110','10001','10001','01111','00001','00010','01100'],
  '!': ['00100','00100','00100','00100','00100','00000','00100'],
  '/': ['00001','00001','00010','00100','01000','10000','10000'],
  ':': ['00000','00100','00100','00000','00100','00100','00000'],
  '.': ['00000','00000','00000','00000','00000','00100','00100'],
  '-': ['00000','00000','00000','11111','00000','00000','00000'],
  '>': ['01000','00100','00010','00001','00010','00100','01000'],
  '%': ['11001','11010','00100','00100','01011','10011','00000'],
  '?': ['01110','10001','00001','00010','00100','00000','00100'],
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
function drawText(g, str, x, y, scale, ch) {
  let cx = x;
  for (const c of str.toUpperCase()) {
    const glyph = FONT[c] || FONT[' '];
    for (let gy = 0; gy < 7; gy++) for (let gx = 0; gx < 5; gx++) {
      if (glyph[gy][gx] === '1') rectF(g, cx + gx * scale, y + gy * scale, scale, scale, ch);
    }
    cx += 6 * scale;
  }
}
const textW = (str, scale) => str.length * 6 * scale - scale;
function emitRects(g, pal, ox = 0, oy = 0) {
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
    const cls = CLASS[ch];
    out.push(`<rect x="${x + ox}" y="${y + oy}" width="${w}" height="${h}" fill="${pal[ch] || '#FF00FF'}"${cls ? ` class="${cls}"` : ''}/>`);
  }
  return out;
}

/* ── pixel art: Ohma Zi-O style helmet (56x60) ── */
const HELMET_W = 56, HELMET_H = 60;
const DIAL = { x: 28, y: 17 };

function buildHelmet() {
  const g = makeGrid(HELMET_W, HELMET_H);
  const CX = 28;

  const shell = (ch, grow) => {
    ellipseF(g, CX, 22, 18 + grow, 15 + grow, ch);
    for (let y = 34; y <= 55; y++) {
      const t = (y - 34) / 21;
      const half = 16 - 8 * Math.pow(t, 1.15) + grow;
      rectF(g, Math.round(CX - half), y, Math.round(half * 2), 1, ch);
    }
  };

  // gold rim + dark steel mask
  shell('Y', 2);
  shell('J', 0);

  // gear-tooth crown along the dome
  for (let a = 196; a <= 344; a += 12) {
    const rad = a * Math.PI / 180;
    const tx = Math.round(CX + 19.5 * Math.cos(rad));
    const ty = Math.round(22 + 16.5 * Math.sin(rad));
    rectF(g, tx - 1, ty - 3, 2, 4, 'Y');
  }

  // long clock-hand antennae
  lineF(g, 15, 13, 3, 3, 'Y', 3);
  lineF(g, 41, 13, 53, 3, 'Y', 3);
  rectF(g, 1, 1, 4, 4, 'Y'); rectF(g, 2, 2, 2, 2, 'H');
  rectF(g, 51, 1, 4, 4, 'Y'); rectF(g, 52, 2, 2, 2, 'H');

  // forehead clock dial
  ellipseF(g, DIAL.x, DIAL.y, 10.5, 10.5, 'Y');
  ellipseF(g, DIAL.x, DIAL.y, 9, 9, 'K');
  for (let a = 0; a < 360; a += 30) {
    const rad = (a - 90) * Math.PI / 180;
    put(g, Math.round(DIAL.x + 7.5 * Math.cos(rad)), Math.round(DIAL.y + 7.5 * Math.sin(rad)),
      a % 90 === 0 ? 'H' : 'Y');
  }
  lineF(g, DIAL.x, DIAL.y, DIAL.x - 4, DIAL.y - 5, 'H', 1);
  lineF(g, DIAL.x, DIAL.y, DIAL.x + 5, DIAL.y - 3, 'H', 1);
  put(g, DIAL.x, DIAL.y, 'H');

  // central gold ridge
  rectF(g, 27, 28, 2, 12, 'Z');
  put(g, 27, 28, 'H'); put(g, 28, 28, 'H');

  // angular red compound eyes with dark rims
  const rows = [
    [12, 22], [11, 22], [11, 22], [11, 22], [11, 21], [12, 21],
    [12, 20], [13, 20], [14, 19], [15, 18], [16, 18], [17, 18],
  ];
  rows.forEach(([a, b], i) => {
    rectF(g, a, 28 + i, b - a + 1, 1, 'D');
    rectF(g, 55 - b, 28 + i, b - a + 1, 1, 'D');
    if (i > 0 && i < rows.length - 1 && b - a > 3) {
      rectF(g, a + 1, 28 + i, b - a - 1, 1, i < 3 ? 'O' : 'R');
      rectF(g, 55 - b + 1, 28 + i, b - a - 1, 1, i < 3 ? 'O' : 'R');
    }
  });

  // gold brow ridges above the eyes
  rectF(g, 11, 27, 13, 1, 'Y');
  rectF(g, 32, 27, 13, 1, 'Y');

  // cheek plates + gold mouth grille
  rectF(g, 17, 41, 2, 9, 'Y');
  rectF(g, 37, 41, 2, 9, 'Y');
  rectF(g, 21, 43, 14, 7, 'Y');
  for (const bx of [22, 25, 28, 31]) rectF(g, bx, 44, 1, 5, 'K');

  // neck
  rectF(g, 23, 52, 10, 5, 'K');
  outlineGrid(g);
  return g;
}

/* ── pixel art: rider bust for the avatar (128x128) ── */
function buildBust() {
  const g = makeGrid(128, 128);
  const CX = 64;

  stamp(g, buildHelmet(), CX - HELMET_W / 2, 8, 1);

  // neck + collar
  rectF(g, 52, 66, 24, 10, 'K');
  rectF(g, 46, 72, 36, 6, 'G');
  rectF(g, 46, 72, 36, 2, 'Y');

  // armoured shoulders
  for (let y = 76; y < 128; y++) {
    const t = (y - 76) / 52;
    const half = Math.round(20 + 30 * Math.pow(t, 0.6));
    rectF(g, CX - half, y, half * 2, 1, 'J');
    rectF(g, CX - half, y, 2, 1, 'Y');
    rectF(g, CX + half - 2, y, 2, 1, 'Y');
  }

  // chest plate
  rectF(g, 46, 88, 36, 26, 'G');
  rectF(g, 46, 88, 36, 2, 'Y');
  rectF(g, 62, 90, 4, 22, 'Z');

  // belt + driver buckle
  rectF(g, 36, 112, 56, 8, 'Y');
  rectF(g, 54, 106, 20, 20, 'Y');
  rectF(g, 56, 108, 16, 16, 'K');
  ellipseF(g, 60, 116, 3, 3, 'R');
  ellipseF(g, 68, 116, 3, 3, 'R');
  put(g, 60, 116, 'H'); put(g, 68, 116, 'H');

  outlineGrid(g);
  return g;
}

/* ── pixel art: coin sprite (12x12) ── */
function buildCoin() {
  const g = makeGrid(12, 12);
  ellipseF(g, 5.5, 5.5, 5, 5, 'K');
  ellipseF(g, 5.5, 5.5, 4, 4, 'Y');
  ellipseF(g, 5.5, 5.5, 2.2, 2.2, 'E');
  put(g, 4, 3, 'W'); put(g, 4, 4, 'W');
  return g;
}

/* ── pixel art: big clock dial for the banner right side ── */
function buildClockDial() {
  const S = 56, C = 28;
  const g = makeGrid(S, S);
  ellipseF(g, C, C, 27, 27, 'Y');
  ellipseF(g, C, C, 25, 25, 'K');
  ellipseF(g, C, C, 23, 23, 'J');
  ellipseF(g, C, C, 21, 21, 'K');
  for (let a = 0; a < 360; a += 30) {
    const rad = (a - 90) * Math.PI / 180;
    const r = 19;
    const major = a % 90 === 0;
    const x = Math.round(C + r * Math.cos(rad));
    const y = Math.round(C + r * Math.sin(rad));
    rectF(g, x - (major ? 1 : 0), y - (major ? 1 : 0), major ? 2 : 1, major ? 2 : 1, major ? 'H' : 'Y');
  }
  return g;
}

function buildClockHand(len, thick) {
  const S = 56, C = 28;
  const g = makeGrid(S, S);
  rectF(g, C - Math.floor(thick / 2), C - len, thick, len, 'H');
  return g;
}

function star(g, x, y, ch) {
  put(g, x, y, ch); put(g, x - 1, y, ch); put(g, x + 1, y, ch);
  put(g, x, y - 1, ch); put(g, x, y + 1, ch);
}

function drawHpBar(g, x, y, w, h) {
  rectF(g, x, y, w, h, 'K');
  rectF(g, x + 2, y + 2, w - 4, h - 4, 'G');
  const fill = Math.round((w - 4) * 0.8);
  rectF(g, x + 2, y + 2, fill, h - 4, 'M');
  for (let tx = x + 2 + 28; tx < x + 2 + fill; tx += 28) rectF(g, tx, y + 2, 1, h - 4, 'K');
  rectF(g, x + 2, y + 2, 4, h - 4, 'Y');
}

const CRT_DEFS = (th) => `<defs>
<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="${th.bgA}"/><stop offset="1" stop-color="${th.bgB}"/>
</linearGradient>
<pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="2" height="2" fill="${th.dot}" opacity="${th.dotOp}"/></pattern>
<pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="${th.scan}" opacity="${th.scanOp}"/></pattern>
<radialGradient id="vig" cx="50%" cy="50%" r="72%">
<stop offset="55%" stop-color="${th.vig}" stop-opacity="0"/><stop offset="100%" stop-color="${th.vig}" stop-opacity="${th.vigOp}"/>
</radialGradient>
<filter id="glow" x="-20%" y="-40%" width="140%" height="180%">
<feGaussianBlur stdDeviation="${th.glowStd}" result="b"/>
<feComponentTransfer in="b" result="b2"><feFuncA type="linear" slope="${th.glowOp}"/></feComponentTransfer>
<feMerge><feMergeNode in="b2"/><feMergeNode in="SourceGraphic"/></feMerge>
</filter>
</defs>`;

const CRT_CSS = `@keyframes twinkle{0%,100%{opacity:.12}50%{opacity:.9}}
@keyframes eyeGlow{0%,100%{opacity:1}50%{opacity:.55}}
@keyframes blink{0%,49%{opacity:1}50%,100%{opacity:0}}
@keyframes tick{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
@keyframes flick{0%,100%{opacity:1}42%{opacity:.94}44%{opacity:1}71%{opacity:.9}73%{opacity:1}}
@keyframes sweep{0%{transform:translateY(-40px)}100%{transform:translateY(400px)}}
.eye{animation:eyeGlow 2.6s ease-in-out infinite}
.blink{animation:blink 1.1s steps(1) infinite}
.tw{animation:twinkle 2.8s ease-in-out infinite}
.tw2{animation:twinkle 3.6s ease-in-out infinite;animation-delay:1.2s}
.crt{animation:flick 5s steps(1) infinite}
.sweep{animation:sweep 7s linear infinite}`;

function buildBanner(name) {
  const th = THEMES[name];
  const W = 1200, H = 360;
  const g = makeGrid(W, H);

  const HX = 56, HY = 20, HS = 5;
  stamp(g, buildHelmet(), HX, HY, HS);

  const dialCx = HX + DIAL.x * HS + 2;
  const dialCy = HY + DIAL.y * HS + 2;

  // title block
  const TX = 384;
  drawText(g, 'KAMEN RIC1ER', TX + 2, 72, 5, 'K');
  drawText(g, 'KAMEN RIC1ER', TX, 70, 5, 'Y');
  rectF(g, TX, 116, textW('KAMEN RIC1ER', 5), 3, 'Y');
  drawText(g, 'JAVA / SPRING / VUE', TX + 2, 144, 2, 'K');
  drawText(g, 'JAVA / SPRING / VUE', TX, 142, 2, 'C');
  drawText(g, '- RIDER OF THE JVM -', TX + 2, 172, 2, 'K');
  drawText(g, '- RIDER OF THE JVM -', TX, 170, 2, 's');
  drawText(g, '> PRESS START', TX, 222, 2, 'F');

  drawText(g, 'HP', 84, 326, 2, 'C');
  drawHpBar(g, 120, 324, 220, 20);
  drawText(g, '1UP', 1046, 316, 2, 'Y');

  // right side: big clock dial
  const CX = 1000, CY = 172, CS = 4;
  const clockG = makeGrid(W, H);
  stamp(clockG, buildClockDial(), CX - 28 * CS, CY - 28 * CS, CS);
  const clockRects = emitRects(clockG, th);

  const handG = makeGrid(W, H);
  stamp(handG, buildClockHand(18, 2), CX - 28 * CS, CY - 28 * CS, CS);
  const handRects = emitRects(handG, th);

  const hourG = makeGrid(W, H);
  stamp(hourG, buildClockHand(11, 3), CX - 28 * CS, CY - 28 * CS, CS);
  const hourRects = emitRects(hourG, th);

  stamp(g, buildCoin(), 1100, 26, 3);

  star(g, 700, 40, 'T');
  star(g, 862, 300, 'U');
  star(g, 780, 250, 'T');
  star(g, 1180, 92, 'U');
  star(g, 340, 300, 'T');

  const rects = emitRects(g, th);

  // title ghosts (chromatic aberration)
  const titleG = makeGrid(W, H);
  drawText(titleG, 'KAMEN RIC1ER', TX, 70, 5, 'Y');
  const ghostA = emitRects(titleG, { Y: th.ghostA });
  const ghostB = emitRects(titleG, { Y: th.ghostB });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="360" viewBox="0 0 1200 360" role="img" aria-label="Kamen Ric1er pixel banner, Ohma Zi-O style helmet">
${CRT_DEFS(th)}
<style>
${CRT_CSS}
.secondHand{transform-box:view-box;transform-origin:${dialCx}px ${dialCy}px;animation:tick 60s steps(60) linear infinite}
.minuteHand{transform-box:view-box;transform-origin:${CX}px ${CY}px;animation:tick 360s steps(60) linear infinite}
.hourHand{transform-box:view-box;transform-origin:${CX}px ${CY}px;animation:tick 4320s steps(24) linear infinite}
</style>
<rect width="1200" height="360" fill="url(#bg)"/>
<rect width="1200" height="360" fill="url(#dots)"/>
<g class="crt">
<g>${clockRects.join('')}</g>
<g class="hourHand">${hourRects.join('')}</g>
<g class="minuteHand" filter="url(#glow)">${handRects.join('')}</g>
<rect x="${CX - 6}" y="${CY - 6}" width="12" height="12" fill="${th.E}"/>
<g opacity="${th.ghostOp}" transform="translate(-4,0)">${ghostA.join('')}</g>
<g opacity="${th.ghostOp}" transform="translate(4,0)">${ghostB.join('')}</g>
<g filter="url(#glow)">${rects.join('')}</g>
<rect class="secondHand" x="${dialCx - 1.5}" y="${dialCy - 34}" width="3" height="34" fill="${th.H}"/>
<rect x="${dialCx - 2.5}" y="${dialCy - 2.5}" width="5" height="5" fill="${th.E}"/>
</g>
<rect width="1200" height="360" fill="url(#scan)"/>
<rect class="sweep" x="0" y="0" width="1200" height="40" fill="${th.glow}" opacity="0.07"/>
<rect width="1200" height="360" fill="url(#vig)"/>
</svg>`;
}

function dividerSvg(th) {
  const sq = [];
  for (let x = -32; x < 1232; x += 32) {
    sq.push(`<rect x="${x}" y="10" width="8" height="6" fill="${th.M}"/>`);
    sq.push(`<rect x="${x + 16}" y="12" width="4" height="2" fill="${th.S}" opacity="0.75"/>`);
    sq.push(`<rect x="${x + 24}" y="12" width="4" height="2" fill="${th.S}" opacity="0.35"/>`);
  }
  const gem = [];
  const halfs = [2, 4, 6, 8, 10, 12, 12, 10, 8, 6, 4, 2];
  halfs.forEach((hw, i) => gem.push(`<rect x="${600 - hw}" y="${7 + i}" width="${hw * 2}" height="1" fill="${th.M}"/>`));
  gem.push(`<rect x="598" y="11" width="4" height="4" fill="${th.E}"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="26" viewBox="0 0 1200 26" role="img" aria-label="pixel divider">
<style>
@keyframes march{to{transform:translateX(-32px)}}
@keyframes gemP{0%,100%{opacity:1}50%{opacity:.55}}
.march{animation:march 1.3s linear infinite}
.gem{animation:gemP 2.4s ease-in-out infinite}
</style>
<g class="march">${sq.join('')}</g>
<g class="gem">${gem.join('')}</g>
</svg>`;
}

const TECH = [
  { label: 'JAVA', color: '#E63946' },
  { label: 'SPRING', color: '#6DB33F' },
  { label: 'VUE', color: '#41B883' },
  { label: 'JS', color: '#F7DF1E' },
  { label: 'MYSQL', color: '#4E9CC0' },
  { label: 'REDIS', color: '#E63946' },
  { label: 'GIT', color: '#F05033' },
  { label: 'DOCKER', color: '#2496ED' },
  { label: 'LINUX', color: '#FCC624' },
  { label: 'HTML', color: '#E34F26' },
  { label: 'CSS', color: '#2965F1' },
  { label: 'JDK', color: '#EE9E2C' },
];

function buildBadgeRow(entries, th, aria) {
  const scale = 2, H = 34, gap = 14, maxW = 560;
  const widths = entries.map((e) => e.label.length * 6 * scale - 2 + 28);
  const rows = [];
  let cur = [], curW = 0;
  entries.forEach((e, i) => {
    const w = widths[i];
    if (cur.length && curW + gap + w > maxW) { rows.push({ items: cur, w: curW }); cur = []; curW = 0; }
    cur.push(i);
    curW += (cur.length > 1 ? gap : 0) + w;
  });
  if (cur.length) rows.push({ items: cur, w: curW });
  const svgW = Math.max(...rows.map((r) => r.w));
  const svgH = rows.length * H + (rows.length - 1) * gap;
  const rects = [];
  let y = 0;
  for (const row of rows) {
    let x = 0;
    for (const idx of row.items) {
      const e = entries[idx], w = widths[idx];
      const g = makeGrid(w, H);
      rectF(g, 0, 0, w, H, 'K');
      rectF(g, 2, 2, w - 4, H - 4, 'Z');
      rectF(g, 4, 4, w - 8, H - 8, 'b');
      const tw = e.label.length * 12 - 2;
      drawText(g, e.label, Math.round((w - tw) / 2), 10, scale, 'x');
      rects.push(...emitRects(g, { K: th.K, Z: e.color, b: th.chipBg, x: th.chipText }, x, y));
      x += w + gap;
    }
    y += H + gap;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}" role="img" aria-label="${aria}">${rects.join('')}</svg>`;
}

/* ── pixel section headings ── */
const ICONS = {
  helmet: [
    '....YYYY....',
    '..YYJJJJYY..',
    '.YJJYYYYJJY.',
    '.YJYKKKKYJY.',
    '.YJRRRRRRJY.',
    '.YJJJJJJJJY.',
    '.YJYYYYYYJY.',
    '..YJJYYJJY..',
    '...YYYYYY...',
  ],
  star: [
    '.....YY.....',
    '....YYYY....',
    '....YYYY....',
    'YYYYYYYYYYYY',
    '.YYYYYYYYYY.',
    '..YYYYYYYY..',
    '..YYYYYYYY..',
    '.YYYY..YYYY.',
    '.YY......YY.',
  ],
  trophy: [
    'YYYYYYYYYYYY',
    'YY.YYYY.YYYY',
    'YY.YYYY.YYYY',
    '.YYYYYYYYYY.',
    '..YYYYYYYY..',
    '...YYYYYY...',
    '....YYYY....',
    '....YYYY....',
    '..YYYYYYYY..',
  ],
  snake: [
    '..YYYYYYYY..',
    '.YY......YY.',
    '.YY.KK...YY.',
    '..YYYYYYYY..',
    '....YYYY....',
    '....YYYY....',
    '..YYYYYYYY..',
    '.YY......YY.',
    '.YY......YY.',
    '..YYYYYYYY..',
  ],
  flag: [
    'YY..........',
    'YY.RRRRRR...',
    'YY.RRRRRRR..',
    'YY.RRRRRRRR.',
    'YY.RRRRRRR..',
    'YY.RRRRRR...',
    'YY..........',
    'YY..........',
    'YY..........',
    'YYYYYYYYYYYY',
  ],
  mail: [
    'YYYYYYYYYYYY',
    'Y.Y......Y.Y',
    'Y..Y....Y..Y',
    'Y...Y..Y...Y',
    'Y....YY....Y',
    'Y..........Y',
    'YYYYYYYYYYYY',
  ],
};

const HEADINGS = [
  { slug: 'about', text: 'PLAYER 1 // ABOUT', icon: 'helmet' },
  { slug: 'tech', text: 'POWER-UPS // TECH STACK', icon: 'star' },
  { slug: 'stats', text: 'SCORE BOARD // GITHUB STATS', icon: 'trophy' },
  { slug: 'snake', text: 'CONTRIBUTION MATRIX', icon: 'snake' },
  { slug: 'projects', text: 'STAGE SELECT // PROJECTS', icon: 'flag' },
  { slug: 'contact', text: 'CONTINUE? // CONTACT', icon: 'mail' },
];

function headingSvg(h, th) {
  const scale = 3, iconW = 12 * scale, gap = 12;
  const tw = textW(h.text, scale);
  const W = iconW + gap + tw + 26;
  const H = 36;
  const g = makeGrid(W, H);
  stamp(g, ICONS[h.icon].map((r) => r.split('')), 0, 0, scale);
  drawText(g, h.text, iconW + gap, 7, scale, 'h');
  const rects = emitRects(g, { Y: th.Y, J: th.J, K: th.K, R: th.R, h: th.heading });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${h.text}">
<style>
@keyframes cur{0%,49%{transform:scaleX(1)}50%,100%{transform:scaleX(0)}}
.cur{transform-box:fill-box;transform-origin:left center;animation:cur .9s steps(1) infinite}
</style>
${rects.join('')}
<rect class="cur" x="${iconW + gap + tw + 10}" y="7" width="12" height="21" fill="${th.cursor}"/>
</svg>`;
}

/* ── self-hosted typing animation ── */
const TYPING_LINES = ['> PRESS START...', 'HENSHIN! KAMEN RIC1ER', 'JAVA / SPRING / VUE', 'RIDER OF THE JVM'];

function typingSvg(th) {
  const scale = 3, W = 760, H = 44;
  const T = 12.8;
  const slot = T / TYPING_LINES.length;
  const typeDur = 1.1;
  const pct = (s) => ((s / T) * 100).toFixed(3);
  // visibility (not opacity) keeps every step verifiable in headless renders and
  // behaves the same when GitHub serves the file through camo.
  let css = `@keyframes blink{0%,49%{transform:scaleX(1)}50%,100%{transform:scaleX(0)}}
.blink{transform-box:fill-box;transform-origin:left center;animation:blink .7s steps(1) infinite}
`;
  let body = '';
  TYPING_LINES.forEach((text, k) => {
    const tw = textW(text, scale);
    const x0 = Math.round((W - tw) / 2);
    const step = typeDur / text.length;
    const hide = k * slot + slot - 0.25;
    let parts = '';
    [...text].forEach((ch, i) => {
      if (ch === ' ') return;
      const g = makeGrid(W, H);
      drawText(g, ch, x0 + i * 6 * scale, 11, scale, 't');
      const rects = emitRects(g, { t: th.heading });
      const a = k * slot + i * step;
      css += `@keyframes c${k}_${i}{0%{visibility:hidden;animation-timing-function:step-end}${pct(a)}%{visibility:visible;animation-timing-function:step-end}${pct(hide)}%,100%{visibility:hidden}}
.c${k}_${i}{animation:c${k}_${i} ${T}s linear infinite}
`;
      parts += `<g class="c${k}_${i}">${rects.join('')}</g>`;
    });
    const curX = x0 + tw + 8;
    css += `@keyframes cur${k}{0%{visibility:hidden;animation-timing-function:step-end}${pct(k * slot + typeDur)}%{visibility:visible;animation-timing-function:step-end}${pct(hide)}%,100%{visibility:hidden}}
.cur${k}{animation:cur${k} ${T}s linear infinite}
`;
    body += `${parts}<g class="cur${k}"><rect class="blink" x="${curX}" y="11" width="12" height="21" fill="${th.cursor}"/></g>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Typing animation: ${TYPING_LINES.join(' / ')}">
<style>
${css}</style>
${body}
</svg>`;
}

/* ── square avatar (rendered to PNG for the GitHub profile picture) ── */
function avatarSvg() {
  const th = THEMES.dark;
  const S = 128;
  const g = makeGrid(S, S);
  stamp(g, buildBust(), 0, 0, 1);
  const rects = emitRects(g, th);
  const dialCx = 64 - HELMET_W / 2 + DIAL.x + 0.5;
  const dialCy = 8 + DIAL.y + 0.5;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 128 128" shape-rendering="crispEdges" role="img" aria-label="Pixel Ohma Zi-O avatar">
<defs>
<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="${th.bgA}"/><stop offset="1" stop-color="${th.bgB}"/>
</linearGradient>
<pattern id="dots" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="1" height="1" fill="${th.dot}" opacity="${th.dotOp}"/></pattern>
<pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#000" opacity="0.3"/></pattern>
<radialGradient id="vig" cx="50%" cy="45%" r="70%">
<stop offset="55%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity="0.6"/>
</radialGradient>
<filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
<feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
</filter>
</defs>
<style>
@keyframes eyeGlow{0%,100%{opacity:1}50%{opacity:.55}}
@keyframes tick{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
.eye{animation:eyeGlow 2.6s ease-in-out infinite}
.secondHand{transform-box:view-box;transform-origin:${dialCx}px ${dialCy}px;animation:tick 60s steps(60) linear infinite}
</style>
<rect width="128" height="128" fill="url(#bg)"/>
<rect width="128" height="128" fill="url(#dots)"/>
<g filter="url(#glow)">${rects.join('')}</g>
<rect class="secondHand" x="${dialCx - 0.5}" y="${dialCy - 7}" width="1" height="7" fill="${th.H}"/>
<rect width="128" height="128" fill="url(#scan)"/>
<rect width="128" height="128" fill="url(#vig)"/>
</svg>`;
}

function main() {
  for (const name of ['dark', 'light']) {
    const th = THEMES[name];
    writeFileSync(join(OUT, `banner-${name}.svg`), buildBanner(name));
    writeFileSync(join(OUT, `divider-${name}.svg`), dividerSvg(th));
    writeFileSync(join(OUT, `tech-${name}.svg`), buildBadgeRow(TECH, th, 'pixel tech stack badges'));
    writeFileSync(join(OUT, `badge-email-${name}.svg`), buildBadgeRow([{ label: 'EMAIL', color: '#E63946' }], th, 'email badge'));
    writeFileSync(join(OUT, `badge-github-${name}.svg`), buildBadgeRow([{ label: 'GITHUB', color: name === 'dark' ? '#C9CCD4' : '#4A4E58' }], th, 'github badge'));
    writeFileSync(join(OUT, `typing-${name}.svg`), typingSvg(th));
    for (const h of HEADINGS) {
      writeFileSync(join(OUT, `heading-${h.slug}-${name}.svg`), headingSvg(h, th));
    }
    console.log('generated', name, 'assets');
  }
  writeFileSync(join(OUT, 'avatar.svg'), avatarSvg());
  console.log('generated avatar');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();

export { THEMES, FONT, makeGrid, put, rectF, ellipseF, lineF, outlineGrid, emitRects, drawText, textW };
