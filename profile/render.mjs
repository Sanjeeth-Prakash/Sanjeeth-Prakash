// profile/render.mjs  —  generates all SVG cards + README.md
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';
import * as si from 'simple-icons';

const __dir = dirname(fileURLToPath(import.meta.url));
const cfg = JSON.parse(readFileSync(join(__dir, 'config.json'), 'utf8'));

// Load GitHub data or fall back to sample
let gh = makeSample();
const dp = join(__dir, 'data', 'github.json');
if (existsSync(dp)) {
  try { Object.assign(gh, JSON.parse(readFileSync(dp, 'utf8'))); } catch (e) { console.warn('Bad data file, using sample'); }
}

mkdirSync(join(__dir, 'cards'), { recursive: true });

const DARK  = cfg.colors.dark;
const LIGHT = cfg.colors.light;

// ── 5×7 pixel font ──────────────────────────────────────────────────────────
const F = {
  A:[4,10,17,31,17,17,17], B:[30,17,17,30,17,17,30], C:[14,17,16,16,16,17,14],
  D:[28,18,17,17,17,18,28], E:[31,16,16,30,16,16,31], F:[31,16,16,30,16,16,16],
  G:[14,17,16,19,17,17,14], H:[17,17,17,31,17,17,17], I:[31,4,4,4,4,4,31],
  J:[7,2,2,2,2,18,12],      K:[17,18,20,24,20,18,17], L:[16,16,16,16,16,16,31],
  M:[17,27,21,17,17,17,17], N:[17,25,21,19,17,17,17], O:[14,17,17,17,17,17,14],
  P:[30,17,17,30,16,16,16], R:[30,17,17,30,20,18,17], S:[14,17,16,14,1,17,14],
  T:[31,4,4,4,4,4,4],       U:[17,17,17,17,17,17,14], V:[17,17,17,17,17,10,4],
  W:[17,17,17,21,21,27,17], X:[17,17,10,4,10,17,17],  Y:[17,17,10,4,4,4,4],
  Z:[31,1,2,4,8,16,31],     ' ':[0,0,0,0,0,0,0],
};

// ── Helpers ──────────────────────────────────────────────────────────────────
const e = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const p = n => Math.round(n);

function card(w, h, c, inner, style = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><style>${style}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style></defs><rect width="${w}" height="${h}" rx="10" fill="${c.card}"/><rect width="${w}" height="${h}" rx="10" fill="none" stroke="${c.border}" stroke-width="1.5"/>${inner}</svg>`;
}

function t(x, y, text, fill, size = 14, weight = 'normal', anchor = 'start') {
  return `<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" font-weight="${weight}" font-family="'Courier New',Consolas,monospace" text-anchor="${anchor}">${e(text)}</text>`;
}

function write(name, svg) {
  writeFileSync(join(__dir, 'cards', name), svg);
  process.stdout.write(`  ✓ ${name}\n`);
}

function sampleLabel(c, W, H) {
  if (!gh.sample) return '';
  return `<rect x="${W - 110}" y="${H - 28}" width="94" height="18" rx="3" fill="${c.squares[1]}"/>${t(W - 63, H - 15, 'sample data', c.card, 10, 'normal', 'middle')}`;
}

// ── Icon lookup ───────────────────────────────────────────────────────────────
const ICON_MAP = {
  python: si.siPython, fastapi: si.siFastapi, pytorch: si.siPytorch,
  'scikit-learn': si.siScikitlearn, scikitlearn: si.siScikitlearn,
  ollama: si.siOllama, sqlite: si.siSqlite, 'aws s3': si.siAmazons3, awss3: si.siAmazons3,
  numpy: si.siNumpy, pandas: si.siPandas, kubernetes: si.siKubernetes,
  docker: si.siDocker, xgboost: si.siXgboost, langchain: si.siLangchain,
  openai: si.siOpenai, linux: si.siLinux, git: si.siGit, github: si.siGithub,
  tensorflow: si.siTensorflow, flask: si.siFlask, redis: si.siRedis,
  mongodb: si.siMongodb, react: si.siReact, typescript: si.siTypescript,
  javascript: si.siJavascript, rust: si.siRust, 'node.js': si.siNodedotjs,
  postgresql: si.siPostgresql, instagram: si.siInstagram, linkedin: si.siLinkedin,
  websocket: null, llms: null, rag: null, yolov8: null, 'computer vision': null,
};

function getIcon(name) {
  return ICON_MAP[name.toLowerCase()] ?? null;
}

// ── Avatar pixel art ──────────────────────────────────────────────────────────
let avatarGrid = null;

async function loadAvatar() {
  const path = join(__dir, 'avatar.jpg');
  if (!existsSync(path)) return null;
  try {
    const { data } = await sharp(path)
      .resize(40, 40, { fit: 'cover', position: 'top' })
      .greyscale().raw().toBuffer({ resolveWithObject: true });
    const grid = [];
    for (let y = 0; y < 40; y++) {
      const row = [];
      for (let x = 0; x < 40; x++) {
        const v = data[y * 40 + x];
        row.push(v > 215 ? 0 : v > 165 ? 1 : v > 115 ? 2 : v > 65 ? 3 : 4);
      }
      grid.push(row);
    }
    return grid;
  } catch (err) {
    console.warn('Avatar load failed:', err.message);
    return null;
  }
}

function avatarSVG(grid, c, ox, oy, cell = 8, gap = 2) {
  const step = cell + gap;
  // Group rects by level for minimal animation classes
  const groups = { 0: [], 1: [], 2: [], 3: [], 4: [] };
  for (let y = 0; y < 40; y++) {
    for (let x = 0; x < 40; x++) {
      const lv = grid ? grid[y][x] : (Math.abs((x * 7 + y * 13) % 5));
      groups[lv].push(`<rect x="${p(ox + x * step)}" y="${p(oy + y * step)}" width="${cell}" height="${cell}" rx="2"/>`);
    }
  }
  const colors = [c.card, c.squares[0], c.squares[1], c.squares[2], c.squares[3]];
  let svg = '';
  for (let lv = 0; lv <= 4; lv++) {
    if (groups[lv].length === 0) continue;
    // Level 4 (darkest = hair/eyes) appears last
    svg += `<g fill="${colors[lv]}" class="av${lv}">${groups[lv].join('')}</g>`;
  }
  const css = `@keyframes av{0%{opacity:0}25%{opacity:1}80%{opacity:1}92%{opacity:0}100%{opacity:0}}` +
    [0,1,2,3,4].map(lv => `.av${lv}{animation:av 14s ${lv * 400}ms infinite}`).join('');
  return { svg, css };
}

// ── Name grid (5×7 pixel font on contribution-graph background) ───────────────
function nameSVG(name, c, ox, oy, cell = 11, gap = 3) {
  const step = cell + gap;
  const charGap = 2;
  const letters = name.toUpperCase().split('');
  const totalCols = letters.length * (5 + charGap) - charGap;

  // Build name pixel set
  const nameSet = new Set();
  letters.forEach((ch, ci) => {
    const pat = F[ch] ?? F[' '];
    const startCol = ci * (5 + charGap);
    for (let r = 0; r < 7; r++) {
      for (let b = 0; b < 5; b++) {
        if (pat[r] & (1 << (4 - b))) nameSet.add(`${startCol + b},${r}`);
      }
    }
  });

  // Background: seeded pseudo-random contribution graph
  let bgRects = '';
  for (let r = 0; r < 7; r++) {
    for (let col = 0; col < totalCols; col++) {
      if (nameSet.has(`${col},${r}`)) continue;
      const lv = (col * 7 + r * 13 + 42) % 5;
      const color = lv === 0 ? c.border : c.squares[lv - 1];
      bgRects += `<rect x="${p(ox + col * step)}" y="${p(oy + r * step)}" width="${cell}" height="${cell}" rx="2" fill="${color}" class="nbg"/>`;
    }
  }

  // Name pixels grouped by letter column for stagger
  let nameRects = '';
  letters.forEach((ch, ci) => {
    const pat = F[ch] ?? F[' '];
    const startCol = ci * (5 + charGap);
    nameRects += `<g class="nl${ci}">`;
    for (let r = 0; r < 7; r++) {
      for (let b = 0; b < 5; b++) {
        if (pat[r] & (1 << (4 - b))) {
          const col = startCol + b;
          nameRects += `<rect x="${p(ox + col * step)}" y="${p(oy + r * step)}" width="${cell}" height="${cell}" rx="2" fill="${c.squares[4]}"/>`;
        }
      }
    }
    nameRects += '</g>';
  });

  const css =
    `@keyframes nbg{0%{opacity:.2}25%{opacity:.2}40%{opacity:.08}80%{opacity:.08}92%{opacity:.2}100%{opacity:.2}}` +
    `.nbg{animation:nbg 14s linear infinite}` +
    `@keyframes nl{0%{opacity:.2}30%{opacity:.2}50%{opacity:1}83%{opacity:1}93%{opacity:.2}100%{opacity:.2}}` +
    letters.map((_, ci) => `.nl${ci}{animation:nl 14s ${2200 + ci * 200}ms infinite}`).join('');

  return { svg: bgRects + nameRects, css, w: totalCols * step - gap, h: 7 * step - gap };
}

// ── Sample data ───────────────────────────────────────────────────────────────
function makeSample() {
  const weeks = [];
  const start = new Date('2026-01-05');
  for (let w = 0; w < 52; w++) {
    const days = [];
    for (let d = 0; d < 7; d++) {
      const dt = new Date(start); dt.setDate(start.getDate() + w * 7 + d);
      const count = Math.pow(Math.random(), 1.8) > 0.4 ? Math.floor(Math.random() * 12) : 0;
      days.push({ date: dt.toISOString().slice(0,10), contributionCount: count });
    }
    weeks.push({ contributionDays: days });
  }
  return {
    sample: true, commits: 847, prs: 42, issues: 28, stars: 156, repos: 23,
    followers: 89, totalContributions: 847, longestStreak: 34,
    longestStreakStart: '2026-03-01', longestStreakEnd: '2026-04-04',
    currentStreak: 12, contributionCalendar: { weeks },
    languages: { Python: 68, JavaScript: 12, Rust: 8, 'C++': 5, Shell: 4, Other: 3 },
  };
}

// ════════════════════════════════════════════════════════════════════════════
//  CARDS
// ════════════════════════════════════════════════════════════════════════════

async function genHeader(theme) {
  const c = theme === 'dark' ? DARK : LIGHT;
  const W = 1280, H = 420, PAD = 28;

  const cell = 8, gap = 2, step = cell + gap;
  const avW = 40 * step - gap; // 398
  const avH = 40 * step - gap;
  const avX = PAD, avY = (H - avH) / 2;

  const { svg: avSvg, css: avCss } = avatarSVG(avatarGrid, c, avX, avY, cell, gap);

  const nameX = avX + avW + 44;
  const nameY = PAD + 32;
  const { svg: nSvg, css: nCss, w: nW, h: nH } = nameSVG(cfg.shortName, c, nameX, nameY);

  const roleY = nameY + nH + 30;
  const locY  = roleY + 32;

  const inner = avSvg + nSvg +
    t(nameX, roleY, cfg.role, c.secondary, 15) +
    t(nameX, locY, '📍 ' + cfg.location, c.secondary, 13);

  write(`header-${theme}.svg`, card(W, H, c, inner, avCss + nCss));
}

async function genAbout(theme) {
  const c = theme === 'dark' ? DARK : LIGHT;
  const W = 1280, H = 280, PAD = 32;

  const lineH = 44;
  const startY = PAD + 36;
  const bx = PAD + 14;
  const lineEnd = startY + cfg.about.length * lineH - 10;

  const hash = (s, i) => ((s.split('').reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) & 0xFFFFFF, i * 1234)) >>> 0).toString(16).padStart(6,'0').slice(0,7);

  let inner = t(PAD, startY - 14, 'git log --oneline --graph --decorate', c.secondary, 12);
  inner += `<line x1="${bx}" y1="${startY + 2}" x2="${bx}" y2="${lineEnd}" stroke="${c.squares[3]}" stroke-width="2" stroke-dasharray="${lineEnd - startY}" stroke-dashoffset="${lineEnd - startY}" class="branch"/>`;

  cfg.about.forEach((msg, i) => {
    const y = startY + (i + 1) * lineH - 6;
    inner += `<circle cx="${bx}" cy="${y - 4}" r="5" fill="${c.squares[3]}" class="ab${i}"/>`;
    inner += t(PAD + 30, y, hash(msg, i), c.squares[3], 12, 'normal');
    if (i === 0) {
      inner += `<rect x="${PAD + 108}" y="${y - 16}" width="92" height="20" rx="4" fill="${c.squares[4]}" class="ab${i}"/>`;
      inner += t(PAD + 112, y - 1, 'HEAD→main', c.card, 11, 'bold');
      inner += t(PAD + 212, y, msg, c.text, 13, 'normal');
    } else {
      inner += t(PAD + 108, y, msg, c.text, 13, 'normal');
    }
  });

  const D = 12;
  const lineLen = lineEnd - startY - 2;
  let css = `@keyframes branch{0%,10%{stroke-dashoffset:${lineLen}}30%{stroke-dashoffset:0}83%{stroke-dashoffset:0}93%{stroke-dashoffset:${lineLen}}100%{stroke-dashoffset:${lineLen}}}.branch{animation:branch ${D}s linear infinite}`;
  css += `@keyframes ab{0%{opacity:0}15%{opacity:1}80%{opacity:1}92%{opacity:0}100%{opacity:0}}`;
  cfg.about.forEach((_, i) => { css += `.ab${i}{animation:ab ${D}s ${i * 350}ms infinite}`; });

  write(`about-${theme}.svg`, card(W, H, c, inner, css));
}

function genStack(theme) {
  const c = theme === 'dark' ? DARK : LIGHT;
  const W = 1280, H = 340, PAD = 20;

  const tools = cfg.stack.slice(0, 16);
  const cols = 8, rows = 2, gapX = 10, gapY = 10;
  const tW = Math.floor((W - PAD * 2 - gapX * (cols - 1)) / cols);
  const tH = Math.floor((H - PAD - 24 - gapY * (rows - 1)) / rows);

  let inner = t(PAD, PAD + 14, 'Stack', c.secondary, 12);

  tools.forEach((tool, i) => {
    const col = i % cols, row = Math.floor(i / cols);
    const tx = PAD + col * (tW + gapX);
    const ty = PAD + 24 + row * (tH + gapY);
    const cx = tx + tW / 2;

    inner += `<rect x="${tx}" y="${ty}" width="${tW}" height="${tH}" rx="8" fill="${c.border}" class="st${i}"/>`;

    const icon = getIcon(tool);
    if (icon) {
      const iColor = `#${icon.hex}`;
      inner += `<svg x="${p(cx - 18)}" y="${ty + 14}" width="36" height="36" viewBox="0 0 24 24" class="st${i}"><path fill="${iColor}" d="${icon.path}"/></svg>`;
    } else {
      inner += `<circle cx="${p(cx)}" cy="${ty + 32}" r="17" fill="${c.squares[2]}" class="st${i}"/>`;
      inner += `<text x="${p(cx)}" y="${ty + 38}" fill="${c.card}" font-size="15" font-weight="bold" font-family="monospace" text-anchor="middle" class="st${i}">${e(tool.charAt(0).toUpperCase())}</text>`;
    }

    const label = tool.length > 9 ? tool.slice(0, 8) + '…' : tool;
    inner += `<text x="${p(cx)}" y="${ty + tH - 12}" fill="${c.text}" font-size="10" font-family="monospace" text-anchor="middle" class="st${i}">${e(label)}</text>`;
  });

  const D = 14;
  let css = `@keyframes st{0%{opacity:0}15%{opacity:1}80%{opacity:1}92%{opacity:0}100%{opacity:0}}`;
  tools.forEach((_, i) => { css += `.st${i}{animation:st ${D}s ${i * 160}ms infinite}`; });

  write(`stack-${theme}.svg`, card(W, H, c, inner, css));
}

function genStats(theme) {
  const c = theme === 'dark' ? DARK : LIGHT;
  const W = 630, H = 300, PAD = 28;

  const stats = [
    { label: 'Commits', v: gh.commits },
    { label: 'PRs',     v: gh.prs },
    { label: 'Issues',  v: gh.issues },
    { label: 'Stars',   v: gh.stars },
    { label: 'Repos',   v: gh.repos },
  ];
  const maxLog = Math.log(Math.max(...stats.map(s => s.v), 1) + 1);
  const barMaxH = H - 110;
  const cols = stats.length;
  const gapX = 14;
  const bW = Math.floor((W - PAD * 2 - gapX * (cols - 1)) / cols);

  let inner = t(PAD, PAD + 16, 'Stats', c.secondary, 12);

  stats.forEach(({ label, v }, i) => {
    const logH = v > 0 ? (Math.log(v + 1) / maxLog) * barMaxH : 6;
    const bH = Math.max(logH, 8);
    const bx = PAD + i * (bW + gapX);
    const by = PAD + 36 + barMaxH - bH;
    inner += `<rect x="${bx}" y="${by}" width="${bW}" height="${bH}" rx="4" fill="${c.squares[3]}" class="sb${i}"/>`;
    inner += `<text x="${p(bx + bW / 2)}" y="${by - 6}" fill="${c.text}" font-size="13" font-weight="bold" font-family="monospace" text-anchor="middle" class="sb${i}">${v}</text>`;
    inner += `<text x="${p(bx + bW / 2)}" y="${PAD + 36 + barMaxH + 20}" fill="${c.secondary}" font-size="11" font-family="monospace" text-anchor="middle">${label}</text>`;
  });

  inner += sampleLabel(c, W, H);

  const D = 12;
  let css = `@keyframes sb{0%{opacity:0}15%{opacity:1}80%{opacity:1}92%{opacity:0}100%{opacity:0}}`;
  stats.forEach((_, i) => { css += `.sb${i}{animation:sb ${D}s ${i * 220}ms infinite}`; });

  write(`stats-${theme}.svg`, card(W, H, c, inner, css));
}

function genLangs(theme) {
  const c = theme === 'dark' ? DARK : LIGHT;
  const W = 630, H = 300, PAD = 24;

  const total = Object.values(gh.languages).reduce((s, v) => s + v, 0);
  const percents = Object.entries(gh.languages)
    .sort((a, b) => b[1] - a[1]).slice(0, 5)
    .map(([name, v]) => ({ name, pct: Math.round(v / total * 100) }));

  const cell = 20, gap = 4, step = cell + gap;
  const gridX = PAD, gridY = PAD + 32;

  const squares = [];
  let filled = 0;
  percents.forEach(({ pct }, li) => {
    for (let j = 0; j < pct && filled < 100; j++, filled++) squares.push(li);
  });
  while (filled < 100) { squares.push(-1); filled++; }

  const shades = [c.squares[4], c.squares[3], c.squares[2], c.squares[1], c.squares[0]];

  let inner = t(PAD, PAD + 16, 'Languages', c.secondary, 12);
  squares.forEach((li, idx) => {
    const row = Math.floor(idx / 10), col = idx % 10;
    const color = li >= 0 ? shades[li] : c.border;
    inner += `<rect x="${p(gridX + col * step)}" y="${p(gridY + row * step)}" width="${cell}" height="${cell}" rx="3" fill="${color}" class="lg${idx}"/>`;
  });

  percents.forEach(({ name, pct }, li) => {
    const ly = gridY + 10 * step + 18 + li * 20;
    inner += `<rect x="${PAD}" y="${ly - 11}" width="12" height="12" rx="2" fill="${shades[li]}"/>`;
    inner += t(PAD + 18, ly, `${name}  ${pct}%`, c.secondary, 11);
  });
  inner += sampleLabel(c, W, H);

  const D = 14, buildMs = D * 1000 * 0.18;
  let css = `@keyframes lg{0%{opacity:0}${(buildMs/(D*1000)*100).toFixed(1)}%{opacity:1}80%{opacity:1}92%{opacity:0}100%{opacity:0}}`;
  squares.forEach((_, i) => { css += `.lg${i}{animation:lg ${D}s ${(i * buildMs / 100).toFixed(0)}ms infinite}`; });

  write(`langs-${theme}.svg`, card(W, H, c, inner, css));
}

function genStreak(theme) {
  const c = theme === 'dark' ? DARK : LIGHT;
  const W = 1280, H = 220, PAD = 28;

  const weeks = gh.contributionCalendar?.weeks ?? [];
  const allDays = weeks.flatMap(w => w.contributionDays);
  const maxCount = Math.max(...allDays.map(d => d.contributionCount), 1);

  const streakSet = new Set();
  if (gh.longestStreakStart && gh.longestStreakEnd) {
    const s = new Date(gh.longestStreakStart), end = new Date(gh.longestStreakEnd);
    allDays.forEach(d => { const dt = new Date(d.date); if (dt >= s && dt <= end) streakSet.add(d.date); });
  }

  const cell = 12, gap = 3, step = cell + gap;
  const gridX = PAD, gridY = PAD + 48;

  let inner = '';
  // Header stats
  const sts = [
    { l: 'Contributions', v: gh.totalContributions },
    { l: 'Current streak', v: `${gh.currentStreak}d` },
    { l: 'Longest streak', v: `${gh.longestStreak}d` },
  ];
  sts.forEach(({ l, v }, i) => {
    const sx = PAD + i * 420;
    inner += t(sx, PAD + 24, `${l}: `, c.secondary, 13);
    inner += t(sx + (l.length * 7.8 + 10), PAD + 24, String(v), c.squares[4], 13, 'bold');
  });

  weeks.forEach((week, wi) => {
    week.contributionDays.forEach((day, di) => {
      const lv = day.contributionCount === 0 ? 0 : Math.ceil(day.contributionCount / maxCount * 4);
      const isStreak = streakSet.has(day.date);
      const color = isStreak ? c.squares[4] : (lv === 0 ? c.border : c.squares[lv - 1]);
      const cls = isStreak ? ' class="sk"' : '';
      inner += `<rect x="${p(gridX + wi * step)}" y="${p(gridY + di * step)}" width="${cell}" height="${cell}" rx="2" fill="${color}"${cls}/>`;
    });
  });

  inner += sampleLabel(c, W, H);

  const skCount = streakSet.size;
  const css = skCount > 0
    ? `@keyframes sk{0%,40%{opacity:.3}60%,100%{opacity:1}}.sk{animation:sk ${(skCount * 0.06).toFixed(2)}s linear forwards}`
    : '';

  write(`streak-${theme}.svg`, card(W, H, c, inner, css));
}

function genProjectsHeading(theme) {
  const c = theme === 'dark' ? DARK : LIGHT;
  write(`projects-heading-${theme}.svg`, card(1280, 56, c, t(28, 34, 'Projects', c.secondary, 12)));
}

function genProject(proj, idx, theme) {
  const c = theme === 'dark' ? DARK : LIGHT;
  const W = 630, H = 190, PAD = 20;

  const langColors = { Python:'#3572A5', JavaScript:'#f1e05a', Rust:'#dea584', 'C++'  :'#f34b7d', Shell:'#89e051', Go:'#00ADD8' };
  const dotColor = langColors[proj.language] ?? c.squares[2];

  // Wrap description to 2 lines
  const words = proj.description.split(' ');
  let l1 = '', l2 = '';
  words.forEach(w => {
    if (l1.length + w.length < 62) l1 = l1 ? l1 + ' ' + w : w;
    else l2 = l2 ? l2 + ' ' + w : w;
  });

  let inner = t(PAD, PAD + 22, proj.name, c.squares[4], 16, 'bold');
  inner += t(PAD, PAD + 50, l1, c.text, 12);
  if (l2.trim()) inner += t(PAD, PAD + 68, l2, c.text, 12);
  inner += `<circle cx="${PAD + 7}" cy="${H - 46}" r="6" fill="${dotColor}"/>`;
  inner += t(PAD + 20, H - 40, proj.language, c.secondary, 12);
  (proj.tags ?? []).forEach((tag, ti) => {
    const tx = PAD + 100 + ti * 85;
    inner += `<rect x="${tx}" y="${H - 60}" width="78" height="20" rx="4" fill="${c.border}"/>`;
    inner += t(tx + 7, H - 44, tag, c.secondary, 10);
  });
  inner += t(W - PAD, H - 18, '→ view repo', c.secondary, 11, 'normal', 'end');

  write(`project-${idx}-${theme}.svg`, card(W, H, c, inner));
}

function genLink(link, idx, theme) {
  const c = theme === 'dark' ? DARK : LIGHT;
  const W = 308, H = 72;
  const icon = getIcon(link.name);
  let inner = '';
  if (icon) {
    inner += `<svg x="20" y="16" width="38" height="38" viewBox="0 0 24 24"><path fill="#${icon.hex}" d="${icon.path}"/></svg>`;
  }
  inner += t(70, 42, link.label, c.text, 14, 'bold');
  write(`link-${idx}-${theme}.svg`, card(W, H, c, inner));
}

function genFooter(theme) {
  const c = theme === 'dark' ? DARK : LIGHT;
  const W = 1280, H = 96, PAD = 32;

  const cell = 13, gap = 3, step = cell + gap;
  const barY = 54, barW = W - PAD * 2;
  const nCells = Math.floor(barW / step);

  let inner = t(PAD, PAD + 14, '$ git push origin main', c.text, 14, 'bold');
  inner += t(W - PAD, PAD + 14, 'Everything up-to-date ✓', c.secondary, 13, 'normal', 'end');

  for (let i = 0; i < nCells; i++) {
    // Background track
    inner += `<rect x="${PAD + i * step}" y="${barY}" width="${cell}" height="${cell}" rx="2" fill="${c.border}"/>`;
    // Fill square animated
    inner += `<rect x="${PAD + i * step}" y="${barY}" width="${cell}" height="${cell}" rx="2" fill="${c.squares[3]}" class="fp${i}"/>`;
  }

  const D = 12, fillMs = D * 1000 * 0.55;
  let css = `@keyframes fp{0%,5%{opacity:0}${((fillMs/(D*1000))*100+5).toFixed(1)}%{opacity:1}75%{opacity:1}88%{opacity:0}100%{opacity:0}}`;
  for (let i = 0; i < nCells; i++) {
    css += `.fp${i}{animation:fp ${D}s ${(i * fillMs / nCells).toFixed(0)}ms infinite}`;
  }

  write(`footer-${theme}.svg`, card(W, H, c, inner, css));
}

// ── README ────────────────────────────────────────────────────────────────────
function genReadme() {
  const pic = (name, alt, w) =>
    `<picture>\n  <source media="(prefers-color-scheme: dark)" srcset="profile/cards/${name}-dark.svg">\n  <img src="profile/cards/${name}-light.svg" alt="${alt}" width="${w}">\n</picture>`;

  const links = [
    { name: 'instagram', label: 'Instagram', url: cfg.links.instagram },
    { name: 'github',    label: 'GitHub',    url: cfg.links.github },
    { name: 'linkedin',  label: 'LinkedIn',  url: cfg.links.linkedin },
    { name: 'email',     label: 'Email',     url: `mailto:${cfg.links.email}` },
  ];

  let md = `<!-- Auto-generated by profile/render.mjs — edit profile/config.json, not this file -->\n\n`;
  md += pic('header', cfg.shortName, '100%') + '\n\n';
  md += pic('about',  'About', '100%') + '\n\n';
  md += pic('stack',  'Stack', '100%') + '\n\n';
  md += pic('stats',  'Stats', '49%') + ' ' + pic('langs', 'Languages', '49%') + '\n\n';
  md += pic('streak', 'Streak', '100%') + '\n\n';
  md += pic('projects-heading', 'Projects', '100%') + '\n\n';

  for (let i = 0; i < cfg.projects.length; i += 2) {
    const p1 = cfg.projects[i], p2 = cfg.projects[i + 1];
    if (p1) md += `<a href="${p1.link}">\n${pic(`project-${i}`, p1.name, '49%')}\n</a>`;
    if (p2) md += ` <a href="${p2.link}">\n${pic(`project-${i+1}`, p2.name, '49%')}\n</a>`;
    md += '\n\n';
  }

  links.forEach((l, i) => {
    md += `<a href="${l.url}">\n${pic(`link-${i}`, l.label, '23%')}\n</a> `;
  });
  md += '\n\n' + pic('footer', 'Footer', '100%') + '\n';

  writeFileSync(join(__dir, '..', 'README.md'), md);
  process.stdout.write('  ✓ README.md\n');
}

// ── Preview HTML ──────────────────────────────────────────────────────────────
function genPreview() {
  const imgTag = (name, cls) =>
    `<img src="profile/cards/${name}-dark.svg" data-dark="profile/cards/${name}-dark.svg" data-light="profile/cards/${name}-light.svg" class="${cls}" alt="${name}">`;

  let body = '';
  ['header','about','stack'].forEach(n => { body += imgTag(n, 'full') + '\n'; });
  body += `<div class="row">${imgTag('stats','half')} ${imgTag('langs','half')}</div>\n`;
  body += imgTag('streak', 'full') + '\n';
  body += imgTag('projects-heading', 'full') + '\n';
  for (let i = 0; i < cfg.projects.length; i += 2) {
    body += `<div class="row">${imgTag(`project-${i}`,'half')} ${cfg.projects[i+1] ? imgTag(`project-${i+1}`,'half') : ''}</div>\n`;
  }
  body += `<div class="row">${[0,1,2,3].map(i => imgTag(`link-${i}`,'quarter')).join(' ')}</div>\n`;
  body += imgTag('footer', 'full') + '\n';

  const html = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>${cfg.shortName} — Profile Preview</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{background:#0d1117;padding:20px;font-family:sans-serif}
  body.light{background:#f0f0f0}
  .container{max-width:1280px;margin:0 auto;display:flex;flex-direction:column;gap:10px}
  img{display:block;border-radius:10px;width:100%}
  .full{width:100%} .half{flex:1} .quarter{flex:1}
  .row{display:flex;gap:10px}
  .toggle{position:fixed;top:16px;right:16px;padding:8px 18px;background:#e1141a;color:#fff;border:none;border-radius:6px;cursor:pointer;font-size:14px;font-weight:bold}
</style></head>
<body>
<button class="toggle" onclick="document.body.classList.toggle('light');document.querySelectorAll('img[data-dark]').forEach(i=>i.src=document.body.classList.contains('light')?i.dataset.light:i.dataset.dark)">
  Toggle Light / Dark
</button>
<div class="container">${body}</div>
</body></html>`;

  writeFileSync(join(__dir, 'preview.html'), html);
  process.stdout.write(`  ✓ preview.html\n`);
  process.stdout.write(`\n  Open preview: file:///${join(__dir,'preview.html').replace(/\\/g,'/')}\n`);
}

// ── Main ──────────────────────────────────────────────────────────────────────
console.log('Loading avatar…');
avatarGrid = await loadAvatar();
if (avatarGrid) console.log('  ✓ avatar.jpg processed (40×40)');
else console.log('  ⚠ No avatar, using placeholder grid');

for (const theme of ['dark','light']) {
  console.log(`\n${theme} theme:`);
  await genHeader(theme);
  await genAbout(theme);
  genStack(theme);
  genStats(theme);
  genLangs(theme);
  genStreak(theme);
  genProjectsHeading(theme);
  cfg.projects.forEach((proj, i) => genProject(proj, i, theme));
  const links = [
    { name: 'instagram', label: 'Instagram' },
    { name: 'github',    label: 'GitHub' },
    { name: 'linkedin',  label: 'LinkedIn' },
    { name: 'email',     label: 'Email' },
  ];
  links.forEach((l, i) => genLink(l, i, theme));
  genFooter(theme);
}

genReadme();
genPreview();
console.log('\nAll done.');
