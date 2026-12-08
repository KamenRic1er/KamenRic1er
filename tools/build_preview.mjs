import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';

const GEN_DIR = process.env.GEN_DIR || join(process.cwd(), 'assets', 'generated');
const A = (f) => readFileSync(join(process.cwd(), 'assets', f), 'utf8').trim();
const G = (f) => readFileSync(join(GEN_DIR, f), 'utf8').trim();
const outFile = process.argv[2];
if (!outFile) {
  console.error('usage: node tools/build_preview.mjs <out.html>');
  process.exit(1);
}
mkdirSync(dirname(outFile), { recursive: true });

const HEADINGS = ['about', 'tech', 'stats', 'snake', 'projects', 'contact'];

const pair = (name, cls = '') => `
  <div class="only-dark ${cls}">{{${name}_DARK}}</div>
  <div class="only-light ${cls}">{{${name}_LIGHT}}</div>`;

const template = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Pixel Kamen Rider Profile — Preview</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; }
  body.dark { background: #0A0B0F; }
  body.light { background: #FBF8F1; }
  #toolbar { position: sticky; top: 0; z-index: 10; display: flex; gap: 10px; justify-content: center; padding: 10px; background: #0A0B0F; border-bottom: 2px solid #E63946; }
  #toolbar button { padding: 9px 18px; border: 2px solid #E63946; background: transparent; color: #E63946; font-family: Consolas, monospace; font-size: 12px; cursor: pointer; letter-spacing: 1px; }
  #toolbar button.active { background: #E63946; color: #0A0B0F; }
  #stage { max-width: 980px; margin: 0 auto; padding: 24px 16px 64px; display: flex; flex-direction: column; align-items: center; gap: 18px; }
  .only-light { display: none !important; }
  body.light .only-light { display: block !important; }
  body.light .only-dark { display: none !important; }
  .fill { width: 100%; }
  .fill svg { width: 100%; height: auto; display: block; }
  .mid { width: 100%; max-width: 720px; }
  .mid svg { width: 100%; height: auto; display: block; }
  .badges svg { max-width: 100%; height: auto; display: block; }
  .badge-links { display: flex; gap: 14px; flex-wrap: wrap; justify-content: center; align-items: center; }
  .badge-links svg { height: 34px; width: auto; display: block; }
  p { max-width: 640px; text-align: center; line-height: 1.8; margin: 0; font-size: 15px; }
  body.dark p { color: #DCDDE4; }
  body.light p { color: #2A2A30; }
  .cards { display: flex; flex-wrap: wrap; justify-content: center; gap: 14px; }
  .cards svg { max-width: 100%; height: auto; display: block; }
  .snake-ph { width: 100%; max-width: 760px; height: 190px; display: flex; align-items: center; justify-content: center; font-family: Consolas, monospace; font-size: 13px; }
  body.dark .snake-ph { border: 2px solid #E63946; color: #FFC300; }
  body.light .snake-ph { border: 2px solid #C8102E; color: #C8102E; }
  sub { font-family: Consolas, monospace; font-size: 12px; }
  body.dark sub { color: #9AA0AE; }
  body.light sub { color: #6E737E; }
</style>
</head>
<body class="dark">
<div id="toolbar">
  <button id="btnDark" onclick="setMode('dark')">DARK</button>
  <button id="btnLight" onclick="setMode('light')">LIGHT</button>
</div>
<div id="stage">

  ${pair('BANNER', 'fill')}
  ${pair('TYPING', 'mid')}
  ${pair('DIVIDER', 'mid')}

  ${pair('HEADING_about')}
  <p>Backend developer with the belt always on. I build services with <b>Java &amp; Spring</b>, craft interfaces with <b>Vue</b>, and read JDK source code for fun. RPC frameworks, forums, weird side quests &mdash; if it compiles, it rides.</p>

  ${pair('QUEST', 'mid')}

  ${pair('HEADING_tech')}
  ${pair('TECH', 'badges')}

  ${pair('HEADING_stats')}
  <div class="cards">
    ${pair('STATS')}
    ${pair('LANGS')}
  </div>
  <div class="cards">${pair('STREAK')}</div>

  ${pair('HEADING_snake')}
  <div class="snake-ph">snake svg is produced by the GitHub Action on the output branch</div>

  ${pair('HEADING_projects')}
  <div class="cards">
    <a href="#">${pair('PIN1')}</a>
    <a href="#">${pair('PIN2')}</a>
    <a href="#">${pair('PIN3')}</a>
    <a href="#">${pair('PIN4')}</a>
  </div>

  ${pair('HEADING_contact')}
  <div class="badge-links">
    ${pair('BADGE_EMAIL')}
    ${pair('BADGE_GITHUB')}
  </div>

  ${pair('DIVIDER2', 'mid')}
  <sub>&copy; 2026 KAMEN RIC1ER &middot; INSERT COIN TO CONTINUE</sub>

</div>
<script>
  function setMode(m) {
    document.body.className = m;
    document.getElementById('btnDark').classList.toggle('active', m === 'dark');
    document.getElementById('btnLight').classList.toggle('active', m === 'light');
  }
  setMode('dark');
</script>
</body>
</html>
`;

let html = template;
const swap = (token, value) => { html = html.replaceAll(`{{${token}}}`, value); };

for (const name of ['dark', 'light']) {
  swap(`BANNER_${name.toUpperCase()}`, A(`banner-${name}.svg`));
  swap(`TYPING_${name.toUpperCase()}`, A(`typing-${name}.svg`));
  swap(`DIVIDER_${name.toUpperCase()}`, A(`divider-${name}.svg`));
  swap(`DIVIDER2_${name.toUpperCase()}`, A(`divider-${name}.svg`));
  swap(`TECH_${name.toUpperCase()}`, A(`tech-${name}.svg`));
  swap(`QUEST_${name.toUpperCase()}`, A(`quest-${name}.svg`));
  swap(`BADGE_EMAIL_${name.toUpperCase()}`, A(`badge-email-${name}.svg`));
  swap(`BADGE_GITHUB_${name.toUpperCase()}`, A(`badge-github-${name}.svg`));
  swap(`STATS_${name.toUpperCase()}`, G(`stats-${name}.svg`));
  swap(`LANGS_${name.toUpperCase()}`, G(`langs-${name}.svg`));
  swap(`STREAK_${name.toUpperCase()}`, G(`streak-${name}.svg`));
  for (let i = 1; i <= 4; i++) swap(`PIN${i}_${name.toUpperCase()}`, G(`pin-${i}-${name}.svg`));
  for (const h of HEADINGS) swap(`HEADING_${h}_${name.toUpperCase()}`, A(`heading-${h}-${name}.svg`));
}

writeFileSync(outFile, html);
console.log('preview written to', outFile, '(' + Math.round(html.length / 1024) + ' KB)');
