import { writeFileSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { makeGrid, put, rectF, emitRects, drawText, textW, FONT } from './gen_pixel_assets.mjs';

const LOGIN = process.env.GH_LOGIN || 'KamenRic1er';
const TOKEN = process.env.GITHUB_TOKEN || '';
const OUT = process.env.OUT_DIR || join(process.cwd(), 'assets', 'generated');

const HDRS = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'kamen-ric1er-profile',
  ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
};

const PAL = {
  dark: {
    a: '#101218', b: '#E63946', c: '#F2F2EE', d: '#9AA0AE',
    e: '#FFC300', f: '#23252F', g: '#161822', k: '#0A0A0E',
  },
  light: {
    a: '#FFFDF8', b: '#C8102E', c: '#1A1A1F', d: '#6E737E',
    e: '#B26B00', f: '#E7E1D3', g: '#F5F0E4', k: '#1A1A1F',
  },
};

const LANG_COLORS = {
  Java: '#B07219', JavaScript: '#F1E05A', TypeScript: '#3178C6', Vue: '#41B883',
  HTML: '#E34C26', CSS: '#563D7C', Shell: '#89E051', Python: '#3572A5',
  C: '#555555', 'C++': '#F34B7D', Go: '#00ADD8', Rust: '#DEA584',
  Kotlin: '#A97BFF', SQL: '#E38C00', Dockerfile: '#384D54',
};
const PIN_REPOS = ['community', 'MyRPC', 'JDKSourceLearn', 'atguigu-note'];
// The pixel font is ASCII-only, so Chinese repo descriptions cannot be drawn.
// These English lines are used instead; edit them freely.
const PIN_DESC = {
  community: 'Spring Boot forum with Redis and Kafka',
  MyRPC: 'RPC framework on Nacos - Socket and Netty',
  JDKSourceLearn: 'JDK source code reading notes',
  'atguigu-note': 'AI course notes: langchain / langgraph',
};
const FALLBACK_COLORS = ['#E63946', '#FFC300', '#2A9D8F', '#8E7DBE', '#F4A261', '#4D96FF'];

async function gh(path) {
  const res = await fetch(`https://api.github.com${path}`, { headers: HDRS });
  if (!res.ok) throw new Error(`GitHub API ${path} -> ${res.status}`);
  return res.json();
}

async function graphql(query, variables) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { ...HDRS, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (json.errors) throw new Error(`GraphQL: ${json.errors[0].message}`);
  return json.data;
}

const CONTRIB_QUERY = `query($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    contributionsCollection(from: $from, to: $to) {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount } }
      }
    }
  }
}`;

function streaks(days) {
  const today = new Date().toISOString().slice(0, 10);
  const list = days.filter((d) => d.date <= today).sort((a, b) => a.date.localeCompare(b.date));
  let longest = 0, run = 0;
  for (const d of list) {
    if (d.contributionCount > 0) { run++; longest = Math.max(longest, run); } else run = 0;
  }
  let current = 0;
  for (let i = list.length - 1; i >= 0; i--) {
    if (list[i].contributionCount > 0) current++;
    else if (i === list.length - 1) continue; // today may not be over yet
    else break;
  }
  return { current, longest };
}

async function collect() {
  const user = await gh(`/users/${LOGIN}`);
  const allRepos = await gh(`/users/${LOGIN}/repos?per_page=100&type=owner&sort=pushed`);
  const repos = allRepos.filter((r) => !r.fork);

  let contrib = null, streak = null;
  if (TOKEN) {
    const to = new Date();
    const from = new Date(to.getTime() - 365 * 864e5);
    try {
      const data = await graphql(CONTRIB_QUERY, {
        login: LOGIN, from: from.toISOString(), to: to.toISOString(),
      });
      const cal = data.user.contributionsCollection.contributionCalendar;
      contrib = cal.totalContributions;
      streak = streaks(cal.weeks.flatMap((w) => w.contributionDays));
    } catch (err) {
      console.warn('graphql failed:', err.message);
    }
  }

  const byName = new Map(allRepos.map((r) => [r.name.toLowerCase(), r]));
  const pinned = PIN_REPOS.map((name) => {
    const r = byName.get(name.toLowerCase());
    return {
      name: r ? r.name : name,
      description: PIN_DESC[name] || (r ? r.description || '' : ''),
      stars: r ? r.stargazers_count : 0,
      lang: r ? r.language || '' : '',
    };
  });

  const langBytes = new Map();
  const sample = [...repos].sort((a, b) => b.size - a.size).slice(0, 20);
  for (const r of sample) {
    try {
      const langs = await gh(`/repos/${LOGIN}/${r.name}/languages`);
      for (const [name, bytes] of Object.entries(langs)) {
        langBytes.set(name, (langBytes.get(name) || 0) + bytes);
      }
    } catch (err) {
      console.warn(`languages skipped for ${r.name}:`, err.message);
    }
  }
  const langs = [...langBytes.entries()]
    .map(([name, bytes]) => ({ name, bytes }))
    .sort((a, b) => b.bytes - a.bytes)
    .slice(0, 6);

  return {
    repos: user.public_repos,
    followers: user.followers,
    stars: repos.reduce((sum, r) => sum + r.stargazers_count, 0),
    contrib,
    streak,
    langs,
    pinned: pinned.slice(0, 4),
  };
}

const fmt = (n) => {
  if (n == null) return '?';
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)}K`;
  return String(n);
};

const clean = (str, max) => {
  const allowed = new Set(Object.keys(FONT));
  return [...String(str).toUpperCase()]
    .map((ch) => (allowed.has(ch) ? ch : ' '))
    .join('')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
};

function card(w, h, pal) {
  const g = makeGrid(w, h);
  rectF(g, 0, 0, w, h, 'k');
  rectF(g, 2, 2, w - 4, h - 4, 'e');
  rectF(g, 4, 4, w - 8, h - 8, 'a');
  rectF(g, 4, 4, w - 8, 28, 'k');
  for (const [x, y] of [[2, 2], [w - 3, 2], [2, h - 3], [w - 3, h - 3]]) put(g, x, y, '.');
  return g;
}

function title(g, w, text, right) {
  drawText(g, text, 16, 13, 2, 'e');
  if (right) drawText(g, right, w - 16 - textW(right, 1), 17, 1, 'd');
}

function svg(g, pal, w, h, aria) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${aria}">${emitRects(g, pal).join('')}</svg>`;
}

function statsSvg(data, pal) {
  const W = 460, H = 200;
  const g = card(W, H, pal);
  title(g, W, 'SCORE BOARD', 'GITHUB');
  const rows = [
    ['REPOS', data.repos],
    ['STARS', data.stars],
    ['FOLLOWERS', data.followers],
    ['CONTRIB 1Y', data.contrib],
  ];
  rows.forEach(([label, n], i) => {
    const y = 46 + i * 36;
    drawText(g, label, 20, y + 8, 1, 'd');
    const val = fmt(n);
    drawText(g, val, W - 24 - textW(val, 3), y, 3, 'c');
    if (i < rows.length - 1) for (let x = 20; x < W - 20; x += 6) put(g, x, y + 29, 'f');
  });
  return svg(g, pal, W, H, 'GitHub stats card');
}

function streakSvg(data, pal) {
  const W = 460, H = 200;
  const g = card(W, H, pal);
  title(g, W, 'STREAK BOARD', 'LAST 365 DAYS');
  const s = data.streak || { current: null, longest: null };
  const cols = [
    ['CURRENT', s.current],
    ['LONGEST', s.longest],
    ['TOTAL 1Y', data.contrib],
  ];
  cols.forEach(([label, n], i) => {
    const cx = 82 + i * 148;
    const val = fmt(n);
    drawText(g, val, Math.round(cx - textW(val, 3) / 2), 62, 3, i === 0 ? 'b' : 'c');
    drawText(g, label, Math.round(cx - textW(label, 1) / 2), 104, 1, 'd');
  });
  for (let x = 20; x < W - 20; x += 6) put(g, x, 134, 'f');
  drawText(g, 'KEEP RIDING', Math.round(W / 2 - textW('KEEP RIDING', 2) / 2), 152, 2, 'e');
  return svg(g, pal, W, H, 'GitHub streak card');
}

function langsSvg(langs, pal) {
  const W = 460, H = 200;
  const g = card(W, H, pal);
  title(g, W, 'TOP LANGS', 'BY BYTES');

  const total = langs.reduce((s, l) => s + l.bytes, 0) || 1;
  const max = langs[0] ? langs[0].bytes : 1;
  const palWithColors = { ...pal };
  langs.forEach((l, i) => {
    const key = String(i + 1);
    palWithColors[key] = LANG_COLORS[l.name] || FALLBACK_COLORS[i % FALLBACK_COLORS.length];
    const y = 46 + i * 24;
    const label = clean(l.name, 10);
    drawText(g, label, 20, y + 3, 1, 'c');
    const bx = 100, bw = 256;
    rectF(g, bx, y, bw, 12, 'f');
    const w = Math.max(6, Math.round((bw - 2) * (l.bytes / max)));
    for (let x = bx + 1; x < bx + 1 + w - 4; x += 6) rectF(g, x, y + 2, 5, 8, key);
    const pct = ((l.bytes / total) * 100).toFixed(1);
    drawText(g, `${pct}%`, W - 20 - textW(`${pct}%`, 1), y + 3, 1, 'd');
  });
  return svg(g, palWithColors, W, H, 'Top languages card');
}

function pinSvg(repo, pal) {
  const W = 400, H = 108;
  const g = card(W, H, pal);
  drawText(g, clean(repo.name, 16), 16, 13, 2, 'e');
  const lang = clean(repo.lang, 12) || 'CODE';
  drawText(g, lang, W - 16 - textW(lang, 1), 17, 1, 'd');
  drawText(g, clean(repo.description, 44) || '- NO DESCRIPTION -', 18, 48, 1, 'd');
  drawText(g, `STARS ${fmt(repo.stars)}`, 18, 74, 1, 'e');
  for (let x = 18; x < W - 18; x += 6) put(g, x, 88, 'f');
  return svg(g, pal, W, H, `Project card: ${repo.name}`);
}

function renderAll(data, outDir = OUT) {
  mkdirSync(outDir, { recursive: true });
  for (const name of ['dark', 'light']) {
    const pal = PAL[name];
    writeFileSync(join(outDir, `stats-${name}.svg`), statsSvg(data, pal));
    writeFileSync(join(outDir, `streak-${name}.svg`), streakSvg(data, pal));
    writeFileSync(join(outDir, `langs-${name}.svg`), langsSvg(data.langs, pal));
    data.pinned.forEach((repo, i) => {
      writeFileSync(join(outDir, `pin-${i + 1}-${name}.svg`), pinSvg(repo, pal));
    });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const data = await collect();
  console.log(
    `repos=${data.repos} stars=${data.stars} followers=${data.followers} contrib=${data.contrib} streak=${data.streak ? `${data.streak.current}/${data.streak.longest}` : '?'} langs=${data.langs.map((l) => l.name).join(',')}`,
  );
  renderAll(data);
  console.log('generated stats assets');
}

export { renderAll, streaks };
