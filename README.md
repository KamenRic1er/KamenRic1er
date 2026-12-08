<!--
  ═══════════════════════════════════════════════════════════════
  PROFILE README
  ── REPO ───────────────────────────────────────────────────────
  github.com/KamenRic1er/KamenRic1er
  assets/ holds the generated SVG art; tools/ regenerates it.

  ── NOTES ──────────────────────────────────────────────────────
  · Everything is served from this repo - no third-party image
    service, so nothing breaks when an external API goes down.
  · Header / footer / portrait / badges / typing line:
      node tools/gen_pixel_assets.mjs
  · Stats / languages / streak / project cards:
      node tools/gen_stats.mjs
      (GITHUB_TOKEN adds the 1y contribution count and the streak
       numbers; without it those fields show '?')
  · The contribution snake is rebuilt by .github/workflows/snake.yml
    every 12h and on every push to main.
  · Project card descriptions are English overrides in PIN_DESC
    inside tools/gen_stats.mjs.
  · assets/tech-icons.svg is a static copy of the icon grid from
    skillicons.dev (MIT) - refresh it with:
      curl "https://skillicons.dev/icons?i=java,spring,vue,js,html,css,mysql,redis,kafka,git,docker,linux&perline=6" -o assets/tech-icons.svg
  · Contact email is pcwl1017@163.com.
  · assets/avatar.png is the profile picture; upload it in
    GitHub Settings -> Public profile.
  · Preview the whole page locally:
      node tools/build_preview.mjs preview.html
  ═══════════════════════════════════════════════════════════════
-->

<div align="center">
  <img src="assets/header.svg" width="100%" alt="Kamen Ric1er - backend developer, Java / Spring / Vue" />
</div>

<div align="center">
  <img src="assets/portrait.svg" width="200" alt="Pixel Ohma Zi-O Kamen Rider portrait" />
</div>

<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/typing-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="assets/typing-light.svg" />
    <img alt="Typing animation: backend developer, Java / Spring / Vue, rider of the JVM" src="assets/typing-light.svg" width="760" />
  </picture>
</div>

<div align="center">
  <a href="mailto:pcwl1017@163.com"><img src="assets/badge-email.svg" height="34" alt="Email" /></a>
  <a href="https://github.com/KamenRic1er"><img src="assets/badge-github.svg" height="34" alt="GitHub" /></a>
</div>

## 👋 About me

- 🔭 Backend developer - I build services with **Java & Spring** and interfaces with **Vue**
- 🛠️ Writing an RPC framework on Nacos (Socket / Netty) and a Spring Boot forum on Redis + Kafka
- 📖 Reading the JDK source code for fun
- 🧠 Taking notes on LangChain / LangGraph
- 💬 Ask me about backend architecture, RPC and the JVM

## 🧰 Tech stack

<div align="center">
  <img src="assets/tech-icons.svg" width="420" alt="Tech stack: Java, Spring, Vue, JavaScript, HTML, CSS, MySQL, Redis, Kafka, Git, Docker, Linux" />
</div>

## 📊 GitHub stats

<div align="center">
  <a href="https://github.com/KamenRic1er">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/generated/stats-dark.svg" />
      <source media="(prefers-color-scheme: light)" srcset="assets/generated/stats-light.svg" />
      <img alt="GitHub stats: repos, stars, followers, contributions" src="assets/generated/stats-light.svg" width="420" />
    </picture>
  </a>
  <a href="https://github.com/KamenRic1er?tab=repositories">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/generated/langs-dark.svg" />
      <source media="(prefers-color-scheme: light)" srcset="assets/generated/langs-light.svg" />
      <img alt="Top languages by bytes" src="assets/generated/langs-light.svg" width="420" />
    </picture>
  </a>
</div>

<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/generated/streak-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="assets/generated/streak-light.svg" />
    <img alt="Contribution streak: current, longest and total over the last year" src="assets/generated/streak-light.svg" width="850" />
  </picture>
</div>

## 🐍 Contribution snake

<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/KamenRic1er/KamenRic1er/output/github-snake-cyber.svg" />
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/KamenRic1er/KamenRic1er/output/github-snake-cyber-light.svg" />
    <img alt="Animated contribution snake - the snake eats my contribution grid" src="https://raw.githubusercontent.com/KamenRic1er/KamenRic1er/output/github-snake-cyber-light.svg" width="100%" />
  </picture>
</div>

## 🚀 Featured projects

<div align="center">
  <a href="https://github.com/KamenRic1er/community">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/generated/pin-1-dark.svg" />
      <source media="(prefers-color-scheme: light)" srcset="assets/generated/pin-1-light.svg" />
      <img alt="Repo: community" src="assets/generated/pin-1-light.svg" width="420" />
    </picture>
  </a>
  <a href="https://github.com/KamenRic1er/MyRPC">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/generated/pin-2-dark.svg" />
      <source media="(prefers-color-scheme: light)" srcset="assets/generated/pin-2-light.svg" />
      <img alt="Repo: MyRPC" src="assets/generated/pin-2-light.svg" width="420" />
    </picture>
  </a>
</div>

<div align="center">
  <a href="https://github.com/KamenRic1er/JDKSourceLearn">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/generated/pin-3-dark.svg" />
      <source media="(prefers-color-scheme: light)" srcset="assets/generated/pin-3-light.svg" />
      <img alt="Repo: JDKSourceLearn" src="assets/generated/pin-3-light.svg" width="420" />
    </picture>
  </a>
  <a href="https://github.com/KamenRic1er/atguigu-note">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/generated/pin-4-dark.svg" />
      <source media="(prefers-color-scheme: light)" srcset="assets/generated/pin-4-light.svg" />
      <img alt="Repo: atguigu-note" src="assets/generated/pin-4-light.svg" width="420" />
    </picture>
  </a>
</div>

## 📫 Contact

<div align="center">
  <a href="mailto:pcwl1017@163.com"><img src="assets/badge-email.svg" height="34" alt="Email" /></a>
  <a href="https://github.com/KamenRic1er"><img src="assets/badge-github.svg" height="34" alt="GitHub" /></a>
</div>

<img src="assets/footer.svg" width="100%" alt="" />

<div align="center">
  <sub>&copy; 2026 Kamen Ric1er</sub>
</div>
