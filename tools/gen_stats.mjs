import { writeFileSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { CARD_THEME, cardFrame, fit, icon, text } from './svgkit.mjs';

const LOGIN = process.env.GH_LOGIN || 'KamenRic1er';
const TOKEN = process.env.GITHUB_TOKEN || '';
const OUT = process.env.OUT_DIR || join(process.cwd(), 'assets', 'generated');

const HDRS = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'kamen-ric1er-profile',
  ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
};

const LANG_COLORS = {
  Java: '#B07219', JavaScript: '#F1E05A', TypeScript: '#3178C6', Vue: '#41B883',
  HTML: '#E34C26', CSS: '#563D7C', Shell: '#89E051', Python: '#3572A5',
  C: '#555555', 'C++': '#F34B7D', Go: '#00ADD8', Rust: '#DEA584',
  Kotlin: '#A97BFF', SQL: '#E38C00', Dockerfile: '#384D54',
};
const PIN_REPOS = ['community', 'MyRPC', 'JDKSourceLearn', 'atguigu-note'];
// The pixel font is gone, but the repo descriptions are Chinese; these English
// lines keep the cards readable. Edit them freely.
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
      pushedAt: r && r.pushed_at ? r.pushed_at.slice(0, 10) : '',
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

const langColor = (name, i = 0) => LANG_COLORS[name] || FALLBACK_COLORS[i % FALLBACK_COLORS.length];

function statsSvg(data, th) {
  const W = 420, H = 212;
  const head = cardFrame({
    w: W, h: H, th, iconName: 'pulse', title: 'GITHUB STATS', sub: LOGIN.toUpperCase(),
    aria: `GitHub stats: ${data.repos} repos, ${data.stars} stars, ${data.followers} followers`,
  });
  const tiles = [
    ['REPOS', data.repos, 'repo'],
    ['STARS', data.stars, 'star'],
    ['FOLLOWERS', data.followers, 'users'],
    ['CONTRIBUTIONS', data.contrib, 'pulse'],
  ];
  const tw = 184, thh = 62, gap = 12;
  let body = '';
  tiles.forEach(([label, n, ic], i) => {
    const x = 20 + (i % 2) * (tw + gap);
    const y = 52 + Math.floor(i / 2) * (thh + gap);
    body += `<rect x="${x}" y="${y}" width="${tw}" height="${thh}" rx="10" fill="${th.tile}"/>`;
    body += text(label, { x: x + 14, y: y + 23, size: 10.5, weight: 700, fill: th.muted, ls: 1.1 });
    body += text(fmt(n), { x: x + 14, y: y + 49, size: 24, weight: 700, fill: th.text });
    body += icon(ic, x + tw - 32, y + 21, 18, th.accentA);
  });
  return `${head}${body}</svg>`;
}

function langsSvg(langs, th) {
  const W = 420, H = 212;
  const head = cardFrame({
    w: W, h: H, th, iconName: 'code', title: 'TOP LANGUAGES', sub: 'BY BYTES',
    aria: `Top languages: ${langs.map((l) => l.name).join(', ')}`,
  });
  const total = langs.reduce((s, l) => s + l.bytes, 0) || 1;
  const max = langs[0] ? langs[0].bytes : 1;
  const BX = 146, BW = 208;
  let body = '';
  langs.forEach((l, i) => {
    const y = 54 + i * 25;
    const color = langColor(l.name, i);
    body += `<circle cx="28" cy="${y + 8}" r="5" fill="${color}"/>`;
    body += text(fit(l.name, 96, 13, 600), { x: 42, y: y + 12.5, size: 13, weight: 600, fill: th.text });
    body += `<rect x="${BX}" y="${y + 3}" width="${BW}" height="10" rx="5" fill="${th.track}"/>`;
    body += `<rect x="${BX}" y="${y + 3}" width="${Math.max(10, Math.round(BW * (l.bytes / max)))}" height="10" rx="5" fill="${color}"/>`;
    body += text(`${((l.bytes / total) * 100).toFixed(1)}%`, { x: W - 20, y: y + 12.5, size: 12, weight: 600, fill: th.muted, anchor: 'end' });
  });
  return `${head}${body}</svg>`;
}

function streakSvg(data, th) {
  const W = 850, H = 176;
  const head = cardFrame({
    w: W, h: H, th, iconName: 'clock', title: 'CONTRIBUTION STREAK', sub: 'LAST 365 DAYS',
    aria: 'Contribution streak: current, longest and total over the last year',
  });
  const s = data.streak || { current: null, longest: null };
  const cols = [['CURRENT', s.current], ['LONGEST', s.longest], ['TOTAL 1Y', data.contrib]];
  let body = '';
  cols.forEach(([label, n], i) => {
    const cx = 142 + i * 283;
    body += text(fmt(n), { x: cx, y: 104, size: 34, weight: 700, fill: i === 0 ? th.accentA : th.text, anchor: 'middle' });
    body += text(label, { x: cx, y: 128, size: 11, weight: 700, fill: th.muted, anchor: 'middle', ls: 1.2 });
    if (i) body += `<line x1="${cx - 142}" y1="62" x2="${cx - 142}" y2="132" stroke="${th.border}" stroke-width="1"/>`;
  });
  const ratio = s.current != null && s.longest ? Math.min(1, s.current / s.longest) : 0;
  body += `<rect x="40" y="148" width="770" height="6" rx="3" fill="${th.track}"/>`;
  if (ratio > 0) body += `<rect x="40" y="148" width="${Math.max(8, Math.round(770 * ratio))}" height="6" rx="3" fill="url(#acc)"/>`;
  return `${head}${body}</svg>`;
}

function pinSvg(repo, th) {
  const W = 420, H = 128;
  const head = cardFrame({
    w: W, h: H, th, iconName: 'repo', title: repo.name,
    sub: (repo.lang || 'CODE').toUpperCase(), subDot: repo.lang ? langColor(repo.lang) : th.muted,
    aria: `Project card: ${repo.name}`,
  });
  let body = text(fit(repo.description || '- no description -', W - 40, 12.5), { x: 20, y: 62, size: 12.5, fill: th.muted });
  body += `<line x1="20" y1="80" x2="${W - 20}" y2="80" stroke="${th.border}" stroke-width="1"/>`;
  body += icon('star', 20, 92, 15, th.accentB);
  body += text(fmt(repo.stars), { x: 41, y: 105, size: 12, weight: 700, fill: th.text });
  if (repo.pushedAt) {
    body += text(`UPDATED ${repo.pushedAt}`, { x: W - 20, y: 105, size: 11, weight: 600, fill: th.muted, anchor: 'end', ls: 0.8 });
  }
  return `${head}${body}</svg>`;
}

function renderAll(data, outDir = OUT) {
  mkdirSync(outDir, { recursive: true });
  for (const name of ['dark', 'light']) {
    const th = CARD_THEME[name];
    writeFileSync(join(outDir, `stats-${name}.svg`), statsSvg(data, th));
    writeFileSync(join(outDir, `langs-${name}.svg`), langsSvg(data.langs, th));
    writeFileSync(join(outDir, `streak-${name}.svg`), streakSvg(data, th));
    data.pinned.forEach((repo, i) => {
      writeFileSync(join(outDir, `pin-${i + 1}-${name}.svg`), pinSvg(repo, th));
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
