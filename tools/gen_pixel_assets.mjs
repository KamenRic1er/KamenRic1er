import { writeFileSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';

const OUT = join(process.cwd(), 'assets');
mkdirSync(OUT, { recursive: true });

const THEMES = {
  dark: {
    bgA: '#0A0B0F', bgB: '#161822', dot: '#8B90A0', dotOp: 0.16,
    K: '#0A0A0E', B: '#17181F', b: '#262933', G: '#3A3E4B', J: '#2E3240',
    R: '#D62828', D: '#8E1B1B', P: '#F2615C',
    S: '#C9CCD4', s: '#8F939D', W: '#F4F6F8',
    E: '#FFD23F', O: '#FF9E1B', Y: '#FFC300', H: '#FFE082', Z: '#8A6D00',
    V: '#FF2E88', C: '#ECECEA', M: '#E63946', F: '#FFC300',
    T: '#9AA0AE', U: '#FFC300',
    chipBg: '#14151B', chipText: '#F2F2EE',
    scan: '#000000', scanOp: 0.34,
    vig: '#000000', vigOp: 0.6,
    glow: '#FFB300', glowStd: 5, glowOp: 1,
    halo: '#FFB300', haloOp: 0.28,
    ghostA: '#00E5FF', ghostB: '#FF2E63', ghostOp: 0.55,
    heading: '#FFC300', cursor: '#E63946',
    panelBg: '#101218', panelLine: '#2A2D38',
  },
  light: {
    bgA: '#FBF8F1', bgB: '#F0EBDD', dot: '#B9B3A4', dotOp: 0.3,
    K: '#1A1A1F', B: '#22232B', b: '#353844', G: '#4A4E58', J: '#2E3138',
    R: '#C8102E', D: '#8A1420', P: '#E4574F',
    S: '#9AA0AC', s: '#6E737E', W: '#FFFFFF',
    E: '#FFC300', O: '#FF9E1B', Y: '#B26B00', H: '#F5C542', Z: '#8A6D00',
    V: '#E4006E', C: '#222226', M: '#C8102E', F: '#C8102E',
    T: '#7A8090', U: '#B26B00',
    chipBg: '#FFFFFF', chipText: '#1A1A1F',
    scan: '#5A3A10', scanOp: 0.1,
    vig: '#5A3A10', vigOp: 0.2,
    glow: '#E4574F', glowStd: 2.5, glowOp: 0.45,
    halo: '#FFB300', haloOp: 0.22,
    ghostA: '#00A6C0', ghostB: '#FF2E63', ghostOp: 0.28,
    heading: '#C8102E', cursor: '#B26B00',
    panelBg: '#FFFDF8', panelLine: '#E7E1D3',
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
  '+': ['00000','00100','00100','11111','00100','00100','00000'],
  '>': ['01000','00100','00010','00001','00010','00100','01000'],
  '<': ['00010','00100','01000','10000','01000','00100','00010'],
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
function stampMap(g, rows, ox, oy, scale) {
  for (let y = 0; y < rows.length; y++) for (let x = 0; x < rows[y].length; x++) {
    const ch = rows[y][x];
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
function emitRects(g, pal, ox = 0, oy = 0, cls = CLASS) {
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
    out.push(`<rect x="${x + ox}" y="${y + oy}" width="${w}" height="${h}" fill="${pal[ch] || '#FF00FF'}"${c ? ` class="${c}"` : ''}/>`);
  }
  return out;
}

/* ── pixel art: Ohma Zi-O inspired rider bust (128x128) ──
   Gold clock dome, spear-tipped clock-hand antennae, huge red compound eyes,
   grille faceplate, gold bead jaw, spiked shoulder wings, diagonal gold sash,
   a cluster of silver clocks on the chest and the Ohma Driver on the belt. */
function buildRider() {
  const g = makeGrid(128, 128);
  const C = 63.5;
  const sym = (pts) => [...pts, ...pts.slice().reverse().map(([x, y]) => [127 - x, y])];
  const mir = (pts) => pts.map(([x, y]) => [127 - x, y]);
  const both = (pts, ch) => { polyF(g, pts, ch); polyF(g, mir(pts), ch); };
  const shrink = (pts, k) => {
    const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
    const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    return pts.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]);
  };

  // neck
  rectF(g, 56, 72, 16, 16, 'B');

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

  // collar
  rectF(g, 51, 83, 25, 5, 'Y');
  rectF(g, 51, 83, 25, 1, 'H');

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

/* ── pixel art: clock ring used behind the portrait ── */
function buildClockRing() {
  const S = 56, C = 28;
  const g = makeGrid(S, S);
  ellipseF(g, C, C, 27, 27, 'Y');
  ellipseF(g, C, C, 24.5, 24.5, '.');
  for (let a = 0; a < 360; a += 15) {
    const rad = (a - 90) * Math.PI / 180;
    const major = a % 90 === 0;
    const r1 = major ? 19 : 21.5, r2 = 23.5;
    lineF(g, C + r1 * Math.cos(rad), C + r1 * Math.sin(rad), C + r2 * Math.cos(rad), C + r2 * Math.sin(rad), major ? 'H' : 'Y', 1);
  }
  return g;
}

function star(g, x, y, ch) {
  put(g, x, y, ch); put(g, x - 1, y, ch); put(g, x + 1, y, ch);
  put(g, x, y - 1, ch); put(g, x, y + 1, ch);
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
<radialGradient id="halo" cx="50%" cy="50%" r="50%">
<stop offset="0" stop-color="${th.halo}" stop-opacity="${th.haloOp}"/><stop offset="100%" stop-color="${th.halo}" stop-opacity="0"/>
</radialGradient>
<filter id="glow" x="-20%" y="-40%" width="140%" height="180%">
<feGaussianBlur stdDeviation="${th.glowStd}" result="b"/>
<feComponentTransfer in="b" result="b2"><feFuncA type="linear" slope="${th.glowOp}"/></feComponentTransfer>
<feMerge><feMergeNode in="b2"/><feMergeNode in="SourceGraphic"/></feMerge>
</filter>
</defs>`;

const CRT_CSS = `@keyframes twinkle{0%,100%{opacity:.12}50%{opacity:.9}}
@keyframes eyeGlow{0%,100%{opacity:1}50%{opacity:.6}}
@keyframes blink{0%,49%{opacity:1}50%,100%{opacity:0}}
@keyframes tick{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
@keyframes flick{0%,100%{opacity:1}42%{opacity:.94}44%{opacity:1}71%{opacity:.9}73%{opacity:1}}
@keyframes sweep{0%{transform:translateY(-40px)}100%{transform:translateY(440px)}}
.eye{animation:eyeGlow 2.6s ease-in-out infinite}
.blink{animation:blink 1.1s steps(1) infinite}
.tw{animation:twinkle 2.8s ease-in-out infinite}
.tw2{animation:twinkle 3.6s ease-in-out infinite;animation-delay:1.2s}
.crt{animation:flick 5s steps(1) infinite}
.sweep{animation:sweep 7s linear infinite}`;

const RIDER_CLS = { R: 'eye', P: 'eye' };

const SKILL_BARS = [
  { label: 'JAVA', fill: 0.94, color: '#E63946' },
  { label: 'SPRING', fill: 0.86, color: '#6DB33F' },
  { label: 'VUE', fill: 0.72, color: '#41B883' },
];

function buildBanner(name) {
  const th = THEMES[name];
  const W = 1200, H = 400;
  const g = makeGrid(W, H);

  // portrait
  const PX = 36, PY = 8, PS = 3;
  const riderRects = emitRects(buildRider(), th, 0, 0, RIDER_CLS);
  const PCX = PX + 64 * PS, PCY = PY + 64 * PS;
  const ringG = makeGrid(W, H);
  stamp(ringG, buildClockRing(), PCX - 28 * 8, PCY - 28 * 8, 8);
  const ringRects = emitRects(ringG, { Y: th.Y, H: th.H });

  // title block
  const TX = 480;
  drawText(g, 'STAGE 01 // JAVA RIDER', TX, 42, 2, 's');
  drawText(g, 'KAMEN RIC1ER', TX + 3, 83, 7, 'K');
  drawText(g, 'KAMEN RIC1ER', TX, 80, 7, 'Y');
  rectF(g, TX, 140, textW('KAMEN RIC1ER', 7), 4, 'Y');
  drawText(g, 'BACKEND DEVELOPER', TX + 2, 166, 2, 'K');
  drawText(g, 'BACKEND DEVELOPER', TX, 164, 2, 'C');
  drawText(g, 'JAVA / SPRING / VUE', TX + 2, 192, 2, 'K');
  drawText(g, 'JAVA / SPRING / VUE', TX, 190, 2, 's');

  // skill bars
  SKILL_BARS.forEach((s, i) => {
    const y = 232 + i * 30;
    drawText(g, s.label, TX, y + 3, 2, 'C');
    const bx = TX + 96, bw = 300, bh = 18;
    rectF(g, bx, y, bw, bh, 'K');
    rectF(g, bx + 2, y + 2, bw - 4, bh - 4, 'G');
    const fill = Math.round((bw - 4) * s.fill);
    for (let x = bx + 2; x < bx + 2 + fill; x += 12) rectF(g, x, y + 2, 10, bh - 4, `s${i}`);
    rectF(g, bx + 2, y + 2, 6, bh - 4, 'W');
  });

  drawText(g, '> PRESS START', TX, 336, 2, 'F');
  drawText(g, '1UP', 1160 - textW('1UP', 2), 330, 2, 'Y');
  drawText(g, '000000', 1160 - textW('000000', 2), 354, 2, 's');

  star(g, 700, 30, 'T');
  star(g, 1120, 60, 'U');
  star(g, 960, 320, 'T');
  star(g, 640, 340, 'U');

  const pal = { ...th };
  SKILL_BARS.forEach((s, i) => { pal[`s${i}`] = s.color; });
  const rects = emitRects(g, pal);

  const titleG = makeGrid(W, H);
  drawText(titleG, 'KAMEN RIC1ER', TX, 80, 7, 'Y');
  const ghostA = emitRects(titleG, { Y: th.ghostA });
  const ghostB = emitRects(titleG, { Y: th.ghostB });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Kamen Ric1er pixel banner: Ohma Zi-O style rider portrait">
${CRT_DEFS(th)}
<style>
${CRT_CSS}
.ring{transform-box:view-box;transform-origin:${PCX}px ${PCY}px;animation:tick 180s linear infinite}
</style>
<rect width="${W}" height="${H}" fill="url(#bg)"/>
<rect width="${W}" height="${H}" fill="url(#dots)"/>
<ellipse cx="${PCX}" cy="${PCY}" rx="230" ry="230" fill="url(#halo)"/>
<g class="crt">
<g class="ring" opacity="0.55">${ringRects.join('')}</g>
<g transform="translate(${PX},${PY}) scale(${PS})" filter="url(#glow)">${riderRects.join('')}</g>
<g opacity="${th.ghostOp}" transform="translate(-4,0)">${ghostA.join('')}</g>
<g opacity="${th.ghostOp}" transform="translate(4,0)">${ghostB.join('')}</g>
<g filter="url(#glow)">${rects.join('')}</g>
</g>
<rect width="${W}" height="${H}" fill="url(#scan)"/>
<rect class="sweep" x="0" y="0" width="${W}" height="40" fill="${th.glow}" opacity="0.07"/>
<rect width="${W}" height="${H}" fill="url(#vig)"/>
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
  const widths = entries.map((e) => e.label.length * 6 * scale - 2 + 40);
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
      // item gem
      const gx = 12, gy = 11;
      rectF(g, gx + 2, gy, 4, 1, 'c');
      rectF(g, gx + 1, gy + 1, 6, 4, 'c');
      rectF(g, gx, gy + 2, 8, 2, 'c');
      rectF(g, gx + 2, gy + 7, 4, 1, 'c');
      rectF(g, gx + 2, gy + 2, 2, 2, 'w');
      drawText(g, e.label, 30, 10, scale, 'x');
      rects.push(...emitRects(g, { K: th.K, Z: e.color, b: th.chipBg, x: th.chipText, c: e.color, w: '#FFFFFF' }, x, y));
      x += w + gap;
    }
    y += H + gap;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}" role="img" aria-label="${aria}">${rects.join('')}</svg>`;
}

/* ── quest log panel ── */
const QUESTS = [
  ['MAIN', 'SPRING BOOT FORUM - REDIS + KAFKA'],
  ['SIDE', 'RPC FRAMEWORK ON NACOS - NETTY'],
  ['STUDY', 'JDK SOURCE CODE READING'],
  ['LEARN', 'LANGCHAIN / LANGGRAPH NOTES'],
];

function questSvg(th) {
  const W = 760, rowH = 26, top = 52;
  const H = top + QUESTS.length * rowH + 18;
  const g = makeGrid(W, H);
  rectF(g, 0, 0, W, H, 'K');
  rectF(g, 2, 2, W - 4, H - 4, 'Y');
  rectF(g, 4, 4, W - 8, H - 8, 'p');
  rectF(g, 4, 4, W - 8, 30, 'K');
  for (const [x, y] of [[2, 2], [W - 3, 2], [2, H - 3], [W - 3, H - 3]]) put(g, x, y, '.');
  drawText(g, 'QUEST LOG', 18, 15, 2, 'Y');
  drawText(g, 'IN PROGRESS', W - 18 - textW('IN PROGRESS', 1), 18, 1, 's');
  QUESTS.forEach(([tag, text], i) => {
    const y = top + i * rowH;
    drawText(g, tag, 22, y + 4, 2, 'Y');
    rectF(g, 22 + 6 * 12 + 4, y, 2, 18, 'Y');
    drawText(g, text, 22 + 6 * 12 + 18, y + 4, 2, 'C');
    if (i < QUESTS.length - 1) for (let x = 22; x < W - 22; x += 6) put(g, x, y + rowH - 2, 'l');
  });
  const rects = emitRects(g, { K: th.K, Y: th.Y, p: th.panelBg, s: th.s, C: th.C, l: th.panelLine });
  const curX = 22 + 6 * 12 + 18 + textW(QUESTS[QUESTS.length - 1][1], 2) + 8;
  const curY = top + (QUESTS.length - 1) * rowH + 4;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Quest log: ${QUESTS.map((q) => `${q[0]} ${q[1]}`).join(' / ')}">
<style>
@keyframes cur{0%,49%{transform:scaleX(1)}50%,100%{transform:scaleX(0)}}
.cur{transform-box:fill-box;transform-origin:left center;animation:cur .9s steps(1) infinite}
</style>
${rects.join('')}
<rect class="cur" x="${curX}" y="${curY}" width="10" height="14" fill="${th.cursor}"/>
</svg>`;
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
  stampMap(g, ICONS[h.icon], 0, 0, scale);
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
  const riderRects = emitRects(buildRider(), th, 0, 0, RIDER_CLS);
  const ringG = makeGrid(128, 128);
  stamp(ringG, buildClockRing(), 64 - 28 * 2, 64 - 28 * 2, 2);
  const ringRects = emitRects(ringG, { Y: th.Y, H: th.H });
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
<radialGradient id="halo" cx="50%" cy="50%" r="50%">
<stop offset="0" stop-color="${th.halo}" stop-opacity="0.35"/><stop offset="100%" stop-color="${th.halo}" stop-opacity="0"/>
</radialGradient>
<filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
<feGaussianBlur stdDeviation="1.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
</filter>
</defs>
<style>
@keyframes eyeGlow{0%,100%{opacity:1}50%{opacity:.6}}
@keyframes tick{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
.eye{animation:eyeGlow 2.6s ease-in-out infinite}
.ring{transform-box:view-box;transform-origin:64px 64px;animation:tick 180s linear infinite}
</style>
<rect width="128" height="128" fill="url(#bg)"/>
<rect width="128" height="128" fill="url(#dots)"/>
<ellipse cx="64" cy="64" rx="62" ry="62" fill="url(#halo)"/>
<g class="ring" opacity="0.5">${ringRects.join('')}</g>
<g filter="url(#glow)">${riderRects.join('')}</g>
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
    writeFileSync(join(OUT, `quest-${name}.svg`), questSvg(th));
    for (const h of HEADINGS) {
      writeFileSync(join(OUT, `heading-${h.slug}-${name}.svg`), headingSvg(h, th));
    }
    console.log('generated', name, 'assets');
  }
  writeFileSync(join(OUT, 'avatar.svg'), avatarSvg());
  console.log('generated avatar');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();

export { THEMES, FONT, makeGrid, put, rectF, ellipseF, lineF, polyF, mirrorX, outlineGrid, emitRects, drawText, textW, buildRider };
