import { writeFileSync, mkdirSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dir = dirname(fileURLToPath(import.meta.url));
const root = join(__dir, '..');
const out  = join(root, 'assets');

mkdirSync(join(out, 'stack'), { recursive: true });

// ── Brand tokens ──────────────────────────────────────────────────────────────
const D = {
  bg:   '#0D1117',
  card: '#161B22',
  brd:  '#30363d',
  text: '#E6EDF3',
  mute: '#8B949E',
  acc:  '#C0392B',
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

const cls = () =>
  `<style>*{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;}</style>`;

function base(width, height, fill, children) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">\n${cls()}\n<rect width="${width}" height="${height}" rx="10" fill="${fill}"/>\n${children}\n</svg>`;
}

// ── Header ────────────────────────────────────────────────────────────────────
function header(c) {
  const W = 1280, H = 180;
  return base(W, H, c.card, `
<text x="48" y="80"  font-size="40" font-weight="700" fill="${c.text}">hey, i'm sanjeeth</text>
<text x="48" y="122" font-size="19" fill="${c.mute}">ai engineer · llms · computer vision · chennai, india</text>
<text x="48" y="155" font-size="16" fill="${c.acc}" font-weight="600">open to work</text>
<line x1="48" y1="96" x2="${W-48}" y2="96" stroke="${c.brd}" stroke-width="1"/>`);
}
w('header-dark.svg',  header(D));
w('header-light.svg', header(L));

// ── Link buttons ──────────────────────────────────────────────────────────────
const links = [
  { id: 'github',    icon: 'GH', label: 'github',    url: 'github.com/Sanjeeth-Prakash' },
  { id: 'linkedin',  icon: 'LI', label: 'linkedin',  url: 'linkedin.com/in/sanjeethprakash' },
  { id: 'instagram', icon: 'IG', label: 'instagram', url: 'instagram.com/sxnjxxth' },
  { id: 'email',     icon: '@',  label: 'email',     url: 'prakash249@yahoo.com' },
];

function linkBtn(lk, c) {
  return base(310, 56, c.card, `
<text x="20" y="24" font-size="11" font-weight="700" fill="${c.acc}" letter-spacing="2">${lk.icon}</text>
<line x1="40" y1="10" x2="40" y2="46" stroke="${c.brd}" stroke-width="1"/>
<text x="52" y="24" font-size="14" font-weight="600" fill="${c.text}">${lk.label}</text>
<text x="52" y="41" font-size="11" fill="${c.mute}">${lk.url}</text>`);
}
for (const lk of links) {
  w(`${lk.id}-dark.svg`,  linkBtn(lk, D));
  w(`${lk.id}-light.svg`, linkBtn(lk, L));
}

// ── Project cards ─────────────────────────────────────────────────────────────
const projects = [
  { id: 'refinery',         name: 'Refinery',         desc: 'LLM-driven AutoML agent — selects, trains and tunes models on any dataset.', sub: 'F1 up to 0.99 · Python · scikit-learn · Groq',  tags: ['AutoML','LLM','Python'] },
  { id: 'auditiq',          name: 'AuditIQ',           desc: 'AI-powered document audit platform — flags risks and extracts clauses.',      sub: 'RAG pipeline · LangChain · Chroma · FastAPI',   tags: ['RAG','NLP','FastAPI'] },
  { id: 'octadeck',         name: 'OctaDeck',          desc: 'Pitch deck generator that turns a brief into a full slide presentation.',      sub: 'GPT-4 · pptx · React · Node',                  tags: ['GenAI','React','PPT'] },
  { id: 'traffic-light-ai', name: 'Traffic Light AI',  desc: 'Reinforcement-learning agent optimising multi-junction signal timing.',        sub: 'SUMO · Deep Q-Network · PyTorch',               tags: ['RL','PyTorch','CV'] },
];

function tag(text, x, c) {
  const tw = text.length * 6.5 + 20;
  return `<rect x="${x}" y="118" width="${tw}" height="20" rx="4" fill="${c.bg}"/><text x="${x+10}" y="132" font-size="11" fill="${c.mute}">${text}</text>`;
}

function projectCard(p, c) {
  const W = 630, H = 160;
  let tx = 20;
  const tags = p.tags.map(t => { const el = tag(t, tx, c); tx += t.length * 6.5 + 32; return el; }).join('\n');
  return base(W, H, c.card, `
<text x="20" y="38"  font-size="18" font-weight="700" fill="${c.link}">${p.name}</text>
<text x="20" y="66"  font-size="13" fill="${c.text}">${p.desc}</text>
<text x="20" y="90"  font-size="12" fill="${c.mute}">${p.sub}</text>
<line x1="20" y1="108" x2="${W-20}" y2="108" stroke="${c.brd}" stroke-width="1"/>
${tags}`);
}
for (const p of projects) {
  w(`${p.id}-dark.svg`,  projectCard(p, D));
  w(`${p.id}-light.svg`, projectCard(p, L));
}

// ── About card ────────────────────────────────────────────────────────────────
const about = [
  { icon: '🎓', text: 'B.Tech IT · SRM IST Chennai, 2024' },
  { icon: '💼', text: 'Looking for AI / ML engineer roles' },
  { icon: '🛠',  text: 'LLMs · RAG · Computer Vision' },
  { icon: '📍', text: 'Chennai, India' },
];
function aboutCard(c) {
  const W = 1280, H = 130;
  const lines = about.map((a, i) => {
    const x = 48 + i * 300;
    return `<text x="${x}" y="62" font-size="18">${a.icon}</text><text x="${x}" y="90" font-size="13" fill="${c.text}" font-weight="600">${a.text}</text>`;
  }).join('\n');
  return base(W, H, c.card, lines);
}
w('about-dark.svg',  aboutCard(D));
w('about-light.svg', aboutCard(L));

// ── Stack icons (individual, height=40) ───────────────────────────────────────
const stack = [
  { id: 'python', label: 'Python' },
  { id: 'java',   label: 'Java'   },
  { id: 'api',    label: 'API'    },
  { id: 'sql',    label: 'SQL'    },
  { id: 'git',    label: 'Git'    },
  { id: 'rag',    label: 'RAG'    },
  { id: 'llm',    label: 'LLM'    },
];

function stackIcon(s, c) {
  const W = 72, H = 40;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<style>*{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;}</style>
<rect width="${W}" height="${H}" rx="8" fill="${c.card}"/>
<rect width="${W}" height="${H}" rx="8" fill="none" stroke="${c.brd}" stroke-width="1"/>
<text x="${W/2}" y="26" font-size="13" font-weight="600" fill="${c.text}" text-anchor="middle">${s.label}</text>
</svg>`;
}
for (const s of stack) {
  w(`stack/${s.id}-dark.svg`,  stackIcon(s, D));
  w(`stack/${s.id}-light.svg`, stackIcon(s, L));
}

// ── README.md (qwelpl structure) ──────────────────────────────────────────────
const BASE  = 'https://raw.githubusercontent.com/Sanjeeth-Prakash/Sanjeeth-Prakash/main/assets';
const STATS = 'https://github-readme-stats.vercel.app/api';
const STREAK = 'https://streak-stats.demolab.com';
const LANGS  = `${STATS}/top-langs`;
const USER   = 'Sanjeeth-Prakash';

const b = (id) => `${BASE}/${id}`;

function pic(dark, light, alt, href) {
  const inner = `<picture><source media="(prefers-color-scheme: dark)" srcset="${dark}"><img alt="${alt}" src="${light}" width="100%"></picture>`;
  return href ? `<a href="${href}">${inner}</a>` : inner;
}

function picInline(dark, light, alt, href, width = '49%') {
  const inner = `<picture><source media="(prefers-color-scheme: dark)" srcset="${dark}"><img alt="${alt}" src="${light}" width="${width}"></picture>`;
  return href ? `<a href="${href}">${inner}</a>` : inner;
}

function picIcon(dark, light, alt, href) {
  const inner = `<picture><source media="(prefers-color-scheme: dark)" srcset="${dark}"><img alt="${alt}" title="${alt}" src="${light}" height="40"></picture>`;
  return href ? `<a href="${href}">${inner}</a>` : inner;
}

const readme = `${pic(b('header-dark.svg'), b('header-light.svg'), "hey, i'm sanjeeth")}

<a href="https://github.com/Sanjeeth-Prakash">${picInline(b('github-dark.svg'), b('github-light.svg'), 'github', '', '').replace(/<a[^>]*>|<\/a>/g,'')}</a>&nbsp;
<a href="https://www.linkedin.com/in/sanjeethprakash/">${picInline(b('linkedin-dark.svg'), b('linkedin-light.svg'), 'linkedin', '', '').replace(/<a[^>]*>|<\/a>/g,'')}</a>&nbsp;
<a href="https://www.instagram.com/sxnjxxth/">${picInline(b('instagram-dark.svg'), b('instagram-light.svg'), 'instagram', '', '').replace(/<a[^>]*>|<\/a>/g,'')}</a>&nbsp;
<a href="mailto:prakash249@yahoo.com">${picInline(b('email-dark.svg'), b('email-light.svg'), 'email', '', '').replace(/<a[^>]*>|<\/a>/g,'')}</a>

<br>

### projects

${picInline(b('refinery-dark.svg'),  b('refinery-light.svg'),  'Refinery',       'https://github.com/Sanjeeth-Prakash')}&nbsp;${picInline(b('auditiq-dark.svg'), b('auditiq-light.svg'), 'AuditIQ', 'https://github.com/Sanjeeth-Prakash')}

${picInline(b('octadeck-dark.svg'),  b('octadeck-light.svg'),  'OctaDeck',       'https://github.com/Sanjeeth-Prakash')}&nbsp;${picInline(b('traffic-light-ai-dark.svg'), b('traffic-light-ai-light.svg'), 'Traffic Light AI', 'https://github.com/Sanjeeth-Prakash')}

<br>

### about

${pic(b('about-dark.svg'), b('about-light.svg'), 'about')}

<br>

### activity

<img src="${STATS}?username=${USER}&show_icons=true&theme=transparent&hide_border=true&title_color=C0392B&text_color=8B949E&icon_color=C0392B" width="100%"/>

<img src="${LANGS}/?username=${USER}&layout=compact&theme=transparent&hide_border=true&title_color=C0392B&text_color=8B949E" width="100%"/>

<img src="${STREAK}/?user=${USER}&theme=transparent&hide_border=true&ring=C0392B&fire=C0392B&currStreakLabel=C0392B" width="100%"/>

<br>

### stack

${stack.map(s => picIcon(b(`stack/${s.id}-dark.svg`), b(`stack/${s.id}-light.svg`), s.label, '')).join('&nbsp;\n')}
`;

writeFileSync(join(root, 'README.md'), readme.trim() + '\n', 'utf8');
console.log('  wrote README.md');
console.log('Done.');
