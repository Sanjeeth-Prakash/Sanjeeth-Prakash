// profile/fetch.mjs
// Fetches real GitHub data and saves to profile/data/github.json
import { writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dir = dirname(fileURLToPath(import.meta.url));
const cfg = JSON.parse((await import('fs')).readFileSync(join(__dir, 'config.json'), 'utf8'));

const TOKEN = process.env.GITHUB_TOKEN;
if (!TOKEN) {
  console.error('GITHUB_TOKEN not set — skipping fetch. Cards will use sample data.');
  process.exit(0);
}

const query = `
query($login: String!) {
  user(login: $login) {
    contributionsCollection {
      totalCommitContributions
      totalPullRequestContributions
      totalIssueContributions
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            contributionCount
            date
          }
        }
      }
    }
    repositories(first: 100, ownerAffiliations: OWNER, isFork: false, orderBy: {field: STARGAZERS, direction: DESC}) {
      nodes {
        stargazerCount
        languages(first: 10, orderBy: {field: SIZE, direction: DESC}) {
          edges {
            size
            node { name color }
          }
        }
      }
    }
    followers { totalCount }
    repositories(first: 1, ownerAffiliations: OWNER) {
      totalCount
    }
  }
}`;

async function fetchGH(q, vars) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: q, variables: vars }),
  });
  if (!res.ok) throw new Error(`GitHub API ${res.status}: ${await res.text()}`);
  const json = await res.json();
  if (json.errors) throw new Error(JSON.stringify(json.errors));
  return json.data;
}

console.log(`Fetching data for ${cfg.username}...`);
const data = await fetchGH(query, { login: cfg.username });
const user = data.user;
const cc = user.contributionsCollection;

// Aggregate language sizes
const langSizes = {};
for (const repo of user.repositories.nodes) {
  for (const edge of repo.languages?.edges ?? []) {
    langSizes[edge.node.name] = (langSizes[edge.node.name] ?? 0) + edge.size;
  }
}
const totalSize = Object.values(langSizes).reduce((s, v) => s + v, 0);
const languages = {};
Object.entries(langSizes)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 6)
  .forEach(([name, size]) => { languages[name] = Math.round(size / totalSize * 100); });

// Compute streaks from contribution calendar
const days = cc.contributionCalendar.weeks.flatMap(w => w.contributionDays).sort((a, b) => a.date < b.date ? -1 : 1);
let cur = 0, curStart = '', longest = 0, longestStart = '', longestEnd = '', tempStart = '';
for (const day of days) {
  if (day.contributionCount > 0) {
    if (cur === 0) tempStart = day.date;
    cur++;
    if (cur > longest) { longest = cur; longestStart = tempStart; longestEnd = day.date; }
  } else {
    cur = 0;
  }
}
// Current streak: from today backwards
const today = new Date().toISOString().slice(0, 10);
let currentStreak = 0;
for (let i = days.length - 1; i >= 0; i--) {
  if (days[i].date > today) continue;
  if (days[i].contributionCount > 0) currentStreak++;
  else break;
}

const stars = user.repositories.nodes.reduce((s, r) => s + r.stargazerCount, 0);

const result = {
  sample: false,
  commits: cc.totalCommitContributions,
  prs: cc.totalPullRequestContributions,
  issues: cc.totalIssueContributions,
  stars,
  repos: user.repositories.totalCount,
  followers: user.followers.totalCount,
  totalContributions: cc.contributionCalendar.totalContributions,
  longestStreak: longest,
  longestStreakStart: longestStart,
  longestStreakEnd: longestEnd,
  currentStreak,
  contributionCalendar: cc.contributionCalendar,
  languages,
};

mkdirSync(join(__dir, 'data'), { recursive: true });
writeFileSync(join(__dir, 'data', 'github.json'), JSON.stringify(result, null, 2));
console.log('Saved profile/data/github.json');
console.log(`  commits: ${result.commits}, PRs: ${result.prs}, stars: ${result.stars}, streak: ${result.currentStreak}`);
