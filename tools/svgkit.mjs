// Shared vector helpers for the generated profile art.
// Text is emitted with an explicit textLength so the layout does not depend on
// which fonts the viewer's browser happens to have installed.

export const SANS = "'Segoe UI',system-ui,-apple-system,'Helvetica Neue',Arial,sans-serif";
export const MONO = "'JetBrains Mono','Cascadia Code',Consolas,'SF Mono',Menlo,monospace";

export const CARD_THEME = {
  dark: {
    bg: '#0D1117', border: '#30363D', tile: '#161B22', track: '#21262D',
    text: '#E6EDF3', muted: '#8B949E', accentA: '#E63946', accentB: '#FFC300',
  },
  light: {
    bg: '#FFFFFF', border: '#D0D7DE', tile: '#F6F8FA', track: '#EAEEF2',
    text: '#1F2328', muted: '#656D76', accentA: '#C8102E', accentB: '#B26B00',
  },
};

const parse = (spec) =>
  Object.fromEntries(spec.trim().split(/\s+/).map((p) => [p[0], Number(p.slice(1))]));
const digits = (w) => Object.fromEntries([...'0123456789'].map((d) => [d, w]));

// Advance widths in 1/1000 em, close enough to the sans stack above.
const REG = {
  ...parse(
    'A667 B667 C722 D722 E667 F611 G778 H722 I278 J500 K667 L556 M833 N722 O778 P667 Q778 R722 S667 T611 U722 V667 W944 X667 Y667 Z611 ' +
      'a556 b556 c500 d556 e556 f278 g556 h556 i222 j222 k500 l222 m833 n556 o556 p556 q556 r333 s500 t278 u556 v500 w722 x500 y500 z500 ' +
      '!278 "355 #556 $556 %889 &667 (333 )333 *389 +584 ,278 -333 .278 /278 :278 ;278 <584 =584 >584 ?556 @1015 [278 ]278 _556 |260',
  ),
  ...digits(556),
  ' ': 278,
  '·': 278,
};
const BOLD = {
  ...parse(
    'A722 B722 C722 D722 E667 F611 G778 H722 I278 J556 K722 L611 M833 N722 O778 P667 Q778 R722 S667 T611 U722 V667 W944 X667 Y667 Z611 ' +
      'a556 b611 c556 d611 e556 f333 g611 h611 i278 j278 k556 l278 m889 n611 o611 p611 q611 r389 s556 t333 u611 v556 w778 x556 y556 z500 ' +
      '!333 "474 #556 $556 %889 &722 (333 )333 *389 +584 ,278 -333 .278 /278 :333 ;333 <584 =584 >584 ?611 @975 [333 ]333 _556 |280',
  ),
  ...digits(556),
  ' ': 278,
  '·': 333,
};

const num = (n) => Math.round(n * 100) / 100;
export const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function measure(str, size, weight = 500, ls = 0, family = SANS) {
  const s = String(str);
  const count = [...s].length;
  if (family === MONO) return count * 0.6 * size + ls * Math.max(0, count - 1);
  const table = weight >= 600 ? BOLD : REG;
  let em = 0;
  for (const ch of s) em += (table[ch] ?? 556) / 1000;
  return em * size + ls * Math.max(0, count - 1);
}

export function fit(str, max, size, weight = 500, family = SANS) {
  const s = String(str);
  if (measure(s, size, weight, 0, family) <= max) return s;
  let out = s;
  while (out.length > 1 && measure(`${out}...`, size, weight, 0, family) > max) out = out.slice(0, -1);
  return `${out.trimEnd()}...`;
}

export function text(str, o = {}) {
  const { x = 0, y = 0, size = 13, weight = 500, fill = '#fff', anchor = 'start', family = SANS, ls = 0, opacity } = o;
  const w = measure(str, size, weight, ls, family);
  const attrs = [
    `x="${num(x)}"`,
    `y="${num(y)}"`,
    `font-family="${family}"`,
    `font-size="${size}"`,
    `font-weight="${weight}"`,
    `fill="${fill}"`,
    `text-anchor="${anchor}"`,
    `textLength="${num(w)}"`,
    `lengthAdjust="${family === MONO ? 'spacingAndGlyphs' : 'spacing'}"`,
  ];
  if (ls) attrs.push(`letter-spacing="${ls}"`);
  if (opacity != null) attrs.push(`opacity="${opacity}"`);
  return `<text ${attrs.join(' ')}>${esc(str)}</text>`;
}

const ICONS = {
  star: '<path d="M12 2.6l2.9 6 6.5.9-4.7 4.6 1.1 6.5L12 17.5 6.2 20.6l1.1-6.5L2.6 9.5l6.5-.9z"/>',
  repo: '<path d="M3 6.5A2.5 2.5 0 0 1 5.5 4h3.6a2 2 0 0 1 1.6.8l1 1.2h6.8A2.5 2.5 0 0 1 21 8.5v9a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"/>',
  users:
    '<path d="M9 11.5a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm7.5-.5a3 3 0 1 1 0-6 3 3 0 0 1 0 6zM1.5 20.5c0-3.4 3.8-5.2 7.5-5.2s7.5 1.8 7.5 5.2V22h-15zm15.2-5c2.9.5 5.8 2 5.8 5V22h-4.3v-1.5c0-1.8-.6-3.4-1.5-5z"/>',
  pulse:
    '<path d="M2.5 12.5h4l2.5-6.5 5 13 2.5-6.5h5" fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  clock:
    '<circle cx="12" cy="12" r="8.6" fill="none" stroke-width="2.2"/><path d="M12 7.2V12l3.2 2.1" fill="none" stroke-width="2.2" stroke-linecap="round"/>',
  code: '<path d="M8.6 7.2L3.8 12l4.8 4.8M15.4 7.2L20.2 12l-4.8 4.8" fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  mail: '<path d="M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z"/>',
  github:
    '<path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>',
};
const STROKE_ICONS = new Set(['pulse', 'clock', 'code']);

export function icon(name, x, y, size, color) {
  const paint = STROKE_ICONS.has(name) ? `fill="none" stroke="${color}"` : `fill="${color}"`;
  return `<g transform="translate(${num(x)} ${num(y)}) scale(${num(size / 24)})" ${paint}>${ICONS[name]}</g>`;
}

// Card chrome shared by every data panel: rounded frame, gradient accent tab,
// icon + title on the left and a muted caption on the right.
export function cardFrame({ w, h, th, title, sub, subDot, iconName, aria }) {
  const head = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(aria)}">`,
    `<defs><linearGradient id="acc" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${th.accentA}"/><stop offset="1" stop-color="${th.accentB}"/></linearGradient></defs>`,
    `<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="16" fill="${th.bg}" stroke="${th.border}"/>`,
    `<rect x="24" y="0" width="${w - 48}" height="3" rx="1.5" fill="url(#acc)"/>`,
  ];
  if (iconName) head.push(icon(iconName, 20, 19, 18, th.accentA));
  head.push(text(title, { x: iconName ? 46 : 20, y: 33, size: 13, weight: 700, fill: th.text, ls: 1.4 }));
  if (sub) {
    const sw = measure(sub, 11, 600, 1);
    if (subDot) head.push(`<circle cx="${num(w - 20 - sw - 10)}" cy="29" r="4" fill="${subDot}"/>`);
    head.push(text(sub, { x: w - 20, y: 33, size: 11, weight: 600, fill: th.muted, anchor: 'end', ls: 1 }));
  }
  return head.join('');
}

// Wavy edge for the header and footer bands. `width` must be a multiple of
// `period` so the band can scroll by exactly one period and loop seamlessly.
export function wavePath(y, amp, period, width, bottom) {
  const seg = period / 2;
  let d = `M0 ${y}`;
  for (let x = 0; x < width; x += period) d += ` q ${seg / 2} ${-amp} ${seg} 0 t ${seg} 0`;
  return `${d} L${width} ${bottom} L0 ${bottom} Z`;
}
