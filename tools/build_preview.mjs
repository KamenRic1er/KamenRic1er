import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// Builds a local page that mirrors the README layout so the art can be
// checked in a browser before it is pushed.
//   node tools/build_preview.mjs <out.html>
//   ASSET_ROOT / GEN_DIR override where the assets are read from.
const root = resolve(process.env.ASSET_ROOT || process.cwd());
const genDir = process.env.GEN_DIR || join(root, 'assets', 'generated');
const outFile = process.argv[2];
if (!outFile) {
  console.error('usage: node tools/build_preview.mjs <out.html>');
  process.exit(1);
}
mkdirSync(dirname(outFile), { recursive: true });

const A = (f) => pathToFileURL(join(root, 'assets', f)).href;
const G = (f) => pathToFileURL(join(genDir, f)).href;
const pair = (name, cls = '') => `
  <img class="only-dark ${cls}" src="${name('dark')}" alt="" />
  <img class="only-light ${cls}" src="${name('light')}" alt="" />`;

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Profile preview</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; }
  body.dark { background: #0d1117; color: #e6edf3; }
  body.light { background: #ffffff; color: #1f2328; }
  #toolbar { position: sticky; top: 0; z-index: 10; display: flex; gap: 10px; justify-content: center; padding: 10px; background: #010409; }
  #toolbar button { padding: 8px 18px; border: 1px solid #30363d; background: transparent; color: #e6edf3; font-size: 12px; cursor: pointer; border-radius: 6px; }
  #toolbar button.active { background: #e63946; border-color: #e63946; }
  #stage { max-width: 890px; margin: 0 auto; padding: 0 0 48px; }
  .only-light { display: none !important; }
  body.light .only-light { display: inline-block !important; }
  body.light .only-dark { display: none !important; }
  .full { width: 100%; display: block; }
  .center { text-align: center; }
  .portrait { width: 200px; height: 200px; display: block; margin: 28px auto 20px; }
  .typing { display: block; margin: 0 auto 18px; }
  .badges { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; margin-bottom: 8px; }
  .badges img { height: 34px; }
  h2 { font-size: 24px; font-weight: 600; margin: 34px 0 16px; padding-bottom: 8px; border-bottom: 1px solid #30363d; }
  body.light h2 { border-bottom-color: #d0d7de; }
  ul { margin: 0 0 16px; padding-left: 26px; line-height: 1.75; font-size: 15px; }
  .tech { display: block; margin: 0 auto; }
  .row { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; margin-bottom: 10px; }
  .row img { width: 420px; max-width: 100%; }
  .streak { display: block; margin: 0 auto 10px; width: 850px; max-width: 100%; }
  .snake-ph { height: 160px; display: flex; align-items: center; justify-content: center; font-size: 13px; border: 1px dashed #30363d; border-radius: 12px; color: #8b949e; }
  sub { display: block; text-align: center; margin-top: 18px; font-size: 12px; color: #8b949e; }
</style>
</head>
<body class="dark">
<div id="toolbar">
  <button id="btnDark" onclick="setMode('dark')">DARK</button>
  <button id="btnLight" onclick="setMode('light')">LIGHT</button>
</div>
<div id="stage">

  <img class="full" src="${A('header.svg')}" alt="" />
  <img class="portrait" src="${A('portrait.svg')}" alt="" />
  ${pair((m) => A(`typing-${m}.svg`), 'typing')}
  <div class="badges">
    <img src="${A('badge-email.svg')}" alt="" />
    <img src="${A('badge-github.svg')}" alt="" />
  </div>

  <h2>👋 About me</h2>
  <ul>
    <li>🔭 Backend developer - I build services with <b>Java &amp; Spring</b> and interfaces with <b>Vue</b></li>
    <li>🛠️ Writing an RPC framework on Nacos (Socket / Netty) and a Spring Boot forum on Redis + Kafka</li>
    <li>📖 Reading the JDK source code for fun</li>
    <li>🧠 Taking notes on LangChain / LangGraph</li>
    <li>💬 Ask me about backend architecture, RPC and the JVM</li>
  </ul>

  <h2>🧰 Tech stack</h2>
  <img class="tech" src="${A('tech-icons.svg')}" alt="" />

  <h2>📊 GitHub stats</h2>
  <div class="row">
    ${pair((m) => G(`stats-${m}.svg`))}
    ${pair((m) => G(`langs-${m}.svg`))}
  </div>
  ${pair((m) => G(`streak-${m}.svg`), 'streak')}

  <h2>🐍 Contribution snake</h2>
  <div class="snake-ph">snake svg is produced by the GitHub Action on the output branch</div>

  <h2>🚀 Featured projects</h2>
  <div class="row">
    ${pair((m) => G(`pin-1-${m}.svg`))}
    ${pair((m) => G(`pin-2-${m}.svg`))}
  </div>
  <div class="row">
    ${pair((m) => G(`pin-3-${m}.svg`))}
    ${pair((m) => G(`pin-4-${m}.svg`))}
  </div>

  <h2>📫 Contact</h2>
  <div class="badges">
    <img src="${A('badge-email.svg')}" alt="" />
    <img src="${A('badge-github.svg')}" alt="" />
  </div>

  <img class="full" src="${A('footer.svg')}" alt="" style="margin-top:34px" />
  <sub>&copy; 2026 Kamen Ric1er</sub>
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

writeFileSync(outFile, html);
console.log('preview written to', outFile);
