import { writeFileSync, mkdirSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dir = dirname(fileURLToPath(import.meta.url));
const root = join(__dir, '..');
const out = join(root, 'assets');

mkdirSync(out, { recursive: true });

// ── Brand tokens ──────────────────────────────────────────────────────────────
const D = {
  bg:   '#0D1117',
  card: '#161B22',
  brd:  '#30363d',
  text: '#E6EDF3',
  mute: '#8B949e',
  acc:  '#C0392B',   // red
  link: '#E0AFAF',
};
const L = {
  bg:   '#FBF3EC',
  card: '#FFF8F5',
  brd:  '#E0CECE',
  text: '#1A0A0A',
  mute: '#7A5555',
  acc:  '#B52A1A',
  link: '#8C3B2F',
};

function w(name, svg) {
  writeFileSync(join(out, name), svg, 'utf8');
  console.log('  wrote', name);
}

// ── Helpers ───────────────────────────────────────────────────────────────────
const cls = (c) =>
  `<style>*{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;}</style>`;

function base(width, height, fill, children) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
${cls()}
<rect width="${width}" height="${height}" rx="10" fill="${fill}"/>
${children}
</svg>`;
}

// ── Header ────────────────────────────────────────────────────────────────────
function header(c) {
  const W = 1280, H = 180;
  const inner = `
<text x="48" y="80" font-size="40" font-weight="700" fill="${c.text}">hey, i'm sanjeeth</text>
<text x="48" y="122" font-size="19" fill="${c.mute}">ai engineer · llms · computer vision · chennai, india</text>
<text x="48" y="155" font-size="16" fill="${c.acc}" font-weight="600">open to work</text>
<line x1="48" y1="96" x2="${W - 48}" y2="96" stroke="${c.brd}" stroke-width="1"/>`;
  return base(W, H, c.card, inner);
}

w('header-dark.svg',  header(D));
w('header-light.svg', header(L));

// ── Link buttons ──────────────────────────────────────────────────────────────
const links = [
  { id: 'github',    label: 'github',    icon: 'GH', url: 'github.com/Sanjeeth-Prakash' },
  { id: 'linkedin',  label: 'linkedin',  icon: 'LI', url: 'linkedin.com/in/sanjeethprakash' },
  { id: 'instagram', label: 'instagram', icon: 'IG', url: 'instagram.com/sxnjxxth' },
  { id: 'email',     label: 'email',     icon: '@',  url: 'prakash249@yahoo.com' },
];

function linkBtn(lk, c) {
  const W = 310, H = 56;
  const inner = `
<text x="20" y="24" font-size="11" font-weight="700" fill="${c.acc}" letter-spacing="2">${lk.icon}</text>
<line x1="40" y1="10" x2="40" y2="46" stroke="${c.brd}" stroke-width="1"/>
<text x="52" y="24" font-size="14" font-weight="600" fill="${c.text}">${lk.label}</text>
<text x="52" y="41" font-size="11" fill="${c.mute}">${lk.url}</text>`;
  return base(W, H, c.card, inner);
}

for (const lk of links) {
  w(`${lk.id}-dark.svg`,  linkBtn(lk, D));
  w(`${lk.id}-light.svg`, linkBtn(lk, L));
}

// ── Project cards ─────────────────────────────────────────────────────────────
const projects = [
  {
    id: 'refinery',
    name: 'Refinery',
    desc: 'LLM-driven AutoML agent — selects, trains and tunes models on any dataset.',
    sub: 'F1 up to 0.99 · Python · scikit-learn · Groq',
    tags: ['AutoML', 'LLM', 'Python'],
  },
  {
    id: 'auditiq',
    name: 'AuditIQ',
    desc: 'AI-powered document audit platform — flags risks, extracts clauses.',
    sub: 'RAG pipeline · LangChain · Chroma · FastAPI',
    tags: ['RAG', 'NLP', 'FastAPI'],
  },
  {
    id: 'octadeck',
    name: 'OctaDeck',
    desc: 'Pitch deck generator that turns a brief into a full slide presentation.',
    sub: 'GPT-4 · pptx · React · Node',
    tags: ['GenAI', 'React', 'PPT'],
  },
  {
    id: 'traffic-light-ai',
    name: 'Traffic Light AI',
    desc: 'Reinforcement-learning agent that optimises multi-junction signal timing.',
    sub: 'SUMO · Deep Q-Network · PyTorch',
    tags: ['RL', 'PyTorch', 'CV'],
  },
];

function tag(text, x, c) {
  const pad = 10, h = 20, fs = 11;
  const tw = text.length * 6.5 + pad * 2;
  return `<rect x="${x}" y="118" width="${tw}" height="${h}" rx="4" fill="${c.bg}"/>
<text x="${x + pad}" y="132" font-size="${fs}" fill="${c.mute}">${text}</text>`;
}

function projectCard(p, c) {
  const W = 630, H = 160;
  let tx = 20;
  const tags = p.tags.map(t => {
    const el = tag(t, tx, c);
    tx += t.length * 6.5 + 20 + 12;
    return el;
  }).join('\n');

  const inner = `
<text x="20" y="38" font-size="18" font-weight="700" fill="${c.link}">${p.name}</text>
<text x="20" y="66" font-size="13" fill="${c.text}">${p.desc}</text>
<text x="20" y="90" font-size="12" fill="${c.mute}">${p.sub}</text>
<line x1="20" y1="108" x2="${W - 20}" y2="108" stroke="${c.brd}" stroke-width="1"/>
${tags}`;
  return base(W, H, c.card, inner);
}

for (const p of projects) {
  w(`${p.id}-dark.svg`,  projectCard(p, D));
  w(`${p.id}-light.svg`, projectCard(p, L));
}

// ── About / section heading cards ─────────────────────────────────────────────
const about = [
  { icon: '🎓', text: 'B.Tech IT · SRM IST Chennai, 2024' },
  { icon: '💼', text: 'Looking for AI / ML engineer roles' },
  { icon: '🛠',  text: 'PyTorch · LangChain · Rust · React' },
  { icon: '📍', text: 'Chennai, India' },
];

function aboutCard(c) {
  const W = 1280, H = 130;
  const lines = about.map((a, i) => {
    const x = 48 + i * 300;
    return `<text x="${x}" y="62" font-size="18">${a.icon}</text>
<text x="${x}" y="90" font-size="13" fill="${c.text}" font-weight="600">${a.text}</text>`;
  }).join('\n');
  return base(W, H, c.card, lines);
}

w('about-dark.svg',  aboutCard(D));
w('about-light.svg', aboutCard(L));

// ── Stack card ────────────────────────────────────────────────────────────────
const stack = [
  'Python','PyTorch','scikit-learn','LangChain','FastAPI','Rust',
  'React','Node.js','PostgreSQL','Docker','Git','Linux',
  'Groq','Chroma','Tailwind','TypeScript',
];

function stackCard(c) {
  const cols = 8, cellW = 148, cellH = 42, pad = 24;
  const rows = Math.ceil(stack.length / cols);
  const W = 1280, H = rows * cellH + pad * 2;
  const cells = stack.map((s, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = pad + col * cellW;
    const y = pad + row * cellH;
    return `<rect x="${x}" y="${y}" width="${cellW - 8}" height="${cellH - 6}" rx="6" fill="${c.bg}"/>
<text x="${x + (cellW - 8) / 2}" y="${y + 22}" font-size="12" fill="${c.text}" text-anchor="middle">${s}</text>`;
  }).join('\n');
  return base(W, H, c.card, cells);
}

w('stack-dark.svg',  stackCard(D));
w('stack-light.svg', stackCard(L));

// ── README.md ──────────────────────────────────────────────────────────────────
const BASE = 'https://raw.githubusercontent.com/Sanjeeth-Prakash/Sanjeeth-Prakash/main/assets';
const STATS = 'https://github-readme-stats.vercel.app/api';
const STREAK = 'https://streak-stats.demolab.com';
const LANGS = `${STATS}/top-langs`;
const USER = 'Sanjeeth-Prakash';

function pic(dark, light, alt, link) {
  const img = `<picture>
  <source media="(prefers-color-scheme: dark)"  srcset="${dark}"/>
  <source media="(prefers-color-scheme: light)" srcset="${light}"/>
  <img alt="${alt}" src="${dark}" width="100%"/>
</picture>`;
  return link ? `<a href="${link}">${img}</a>` : img;
}

function pic2(dark, light, alt, link, w = '49%') {
  const img = `<picture>
  <source media="(prefers-color-scheme: dark)"  srcset="${dark}"/>
  <source media="(prefers-color-scheme: light)" srcset="${light}"/>
  <img alt="${alt}" src="${dark}" width="100%"/>
</picture>`;
  const inner = link ? `<a href="${link}">${img}</a>` : img;
  return `<td width="${w}" valign="top">${inner}</td>`;
}

const p = (id) => `${BASE}/${id}`;

const readme = `<div align="center">

${pic(p('header-dark.svg'), p('header-light.svg'), "hey, i'm sanjeeth")}

<table><tr>
${pic2(p('github-dark.svg'),    p('github-light.svg'),    'github',    'https://github.com/Sanjeeth-Prakash', '24%')}
${pic2(p('linkedin-dark.svg'),  p('linkedin-light.svg'),  'linkedin',  'https://www.linkedin.com/in/sanjeethprakash/', '24%')}
${pic2(p('instagram-dark.svg'), p('instagram-light.svg'), 'instagram', 'https://www.instagram.com/sxnjxxth/', '24%')}
${pic2(p('email-dark.svg'),     p('email-light.svg'),     'email',     'mailto:prakash249@yahoo.com', '24%')}
</tr></table>

</div>

### about

${pic(p('about-dark.svg'), p('about-light.svg'), 'about')}

### projects

<table><tr>
${pic2(p('refinery-dark.svg'),  p('refinery-light.svg'),  'Refinery',        'https://github.com/Sanjeeth-Prakash')}
${pic2(p('auditiq-dark.svg'),   p('auditiq-light.svg'),   'AuditIQ',         'https://github.com/Sanjeeth-Prakash')}
</tr><tr>
${pic2(p('octadeck-dark.svg'),  p('octadeck-light.svg'),  'OctaDeck',        'https://github.com/Sanjeeth-Prakash')}
${pic2(p('traffic-light-ai-dark.svg'), p('traffic-light-ai-light.svg'), 'Traffic Light AI', 'https://github.com/Sanjeeth-Prakash')}
</tr></table>

### activity

<table><tr>
<td width="49%"><img src="${STATS}?username=${USER}&show_icons=true&theme=transparent&hide_border=true&title_color=C0392B&text_color=8B949E&icon_color=C0392B" width="100%"/></td>
<td width="49%"><img src="${LANGS}/?username=${USER}&layout=compact&theme=transparent&hide_border=true&title_color=C0392B&text_color=8B949E" width="100%"/></td>
</tr></table>

<img src="${STREAK}/?user=${USER}&theme=transparent&hide_border=true&ring=C0392B&fire=C0392B&currStreakLabel=C0392B" width="100%"/>

### stack

${pic(p('stack-dark.svg'), p('stack-light.svg'), 'stack')}
`;

writeFileSync(join(root, 'README.md'), readme.trim() + '\n', 'utf8');
console.log('  wrote README.md');
console.log('Done.');
