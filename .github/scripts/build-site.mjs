// Builds the showcase (GitHub Pages) from entries.json (build-data.mjs):
//   _site/index.html    start-here cards, the standards tracker and every entry, pre-rendered
//   _site/entries.json  the open dataset, _site/sitemap.xml, app.js, style.css
// Names and descriptions come from the README, GitHub and the IETF Datatracker: everything is escaped.
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const OUT = path.join(ROOT, '_site');
const REPO = 'https://github.com/LF3551/awesome-agent-identity';
const PAGES = 'https://lf3551.github.io/awesome-agent-identity/';
const AUTHOR = { '@type': 'Person', name: 'Aleksei Aleinikov', url: 'https://www.alekseialeinikov.com', sameAs: ['https://github.com/LF3551'] };
export const KINDS = ['Standard', 'Draft', 'Cloud', 'Open source', 'Commercial', 'Guide', 'Community'];

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const compact = (n) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, '')}k` : String(n));
const day = 86400000;

export function since(iso, now) {
  const days = Math.max(0, Math.round((now - new Date(iso)) / day));
  if (days < 1) return 'today';
  if (days < 45) return `${days} day${days === 1 ? '' : 's'} ago`;
  const months = Math.round(days / 30);
  if (months < 18) return `${months} months ago`;
  return `${Math.round(days / 365)} years ago`;
}

// How far a draft is on its way to an RFC, for the tracker. Stages: 0 stopped, 1 in the working group,
// 2 finishing in the working group (last call, consensus), 3 with the IESG, 4 approved and with the
// RFC Editor, 5 published. Working group states are matched first: "WG Consensus: Waiting for
// Write-Up" is still the working group's, not the IESG's "Waiting for Writeup".
export function stage(status) {
  const s = String(status);
  if (/^RFC \d+/.test(s)) return 5;
  if (/Dead|Replaced|Expired|Withdrawn|Parked/i.test(s)) return 0;
  if (/^WG Consensus|In WG Last Call|Waiting for WG Chair/i.test(s)) return 2;
  if (/^WG Document|Adopted|Candidate for WG|Call For Adoption|Active|I-D Exists/i.test(s)) return 1;
  if (/RFC Ed Queue|Approved/i.test(s)) return 4;
  if (/Submitted to IESG|Publication Requested|AD Evaluation|Expert Review|Last Call|Waiting for Writeup|Waiting for AD Go-Ahead|IESG Evaluation|AD is watching/i.test(s)) return 3;
  return 1;
}
export const STAGE_LABEL = ['Stopped', 'In the working group', 'Finishing in the working group', 'With the IESG', 'Approved, being edited', 'Published'];

export function datasetJsonLd(data) {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: 'Awesome Agent Identity: AI agent and non-human identity resources with live data',
    description: `${data.count} standards, IETF drafts, cloud features, open-source tools and platforms for the identity of AI agents and other non-human identities, with GitHub data for ${data.githubRepos} repositories and the live status of ${data.drafts} IETF drafts, refreshed weekly.`,
    url: PAGES,
    sameAs: REPO,
    license: 'https://opensource.org/licenses/MIT',
    isAccessibleForFree: true,
    keywords: ['AI agent identity', 'non-human identity', 'NHI', 'workload identity', 'SPIFFE', 'OAuth', 'MCP authorization', 'WIMSE', 'secrets management'],
    creator: AUTHOR,
    maintainer: AUTHOR,
    dateModified: data.generatedAt,
    distribution: [{ '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: `${PAGES}entries.json` }],
  }).replace(/</g, '\\u003c');
}

export const sitemapXml = (data) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${PAGES}</loc><lastmod>${data.generatedAt.slice(0, 10)}</lastmod></url>\n</urlset>\n`;

function row(e, index, now) {
  const g = e.github && !e.github.error ? e.github : null;
  const search = [e.name, e.description, e.section, e.kind, g?.language, ...(g?.topics || []), e.ietf?.group].filter(Boolean).join(' ').toLowerCase();
  const facts = [];
  if (g) {
    facts.push(`<span class="stars" title="GitHub stars">★ ${compact(g.stars)}</span>`);
    facts.push(`<span title="Last commit">updated ${esc(since(g.pushedAt, now))}</span>`);
    if (g.language) facts.push(`<span>${esc(g.language)}</span>`);
    if (g.license) facts.push(`<span>${esc(g.license)}</span>`);
    if (g.archived) facts.push('<span class="flag">archived</span>');
  }
  if (e.ietf && !e.ietf.error) {
    facts.push(`<span class="status s${stage(e.ietf.status)}">${esc(e.ietf.status)}</span>`);
    facts.push(`<span>${esc(e.ietf.group || 'IETF')} · revision ${esc(e.ietf.rev)}</span>`);
  }
  return `<li class="entry" data-kind="${esc(e.kind)}" data-search="${esc(search)}" data-order="${index}" data-stars="${g?.stars ?? -1}" data-pushed="${g ? new Date(g.pushedAt).getTime() : e.ietf?.updatedAt ? new Date(e.ietf.updatedAt).getTime() : 0}">
  <span class="kind k-${slug(e.kind)}">${esc(e.kind)}</span>
  <div class="body">
    <a class="name" href="${esc(e.url)}" rel="noopener">${esc(e.name)}</a>
    <p class="desc">${esc(e.description)}</p>
    ${facts.length ? `<p class="facts">${facts.join('')}</p>` : ''}
  </div>
</li>`;
}

function tracker(drafts, now) {
  const sorted = [...drafts].sort((a, b) => stage(b.ietf.status) - stage(a.ietf.status) || new Date(b.ietf.updatedAt) - new Date(a.ietf.updatedAt));
  return `<table class="tracker">
    <thead><tr><th scope="col">Draft</th><th scope="col">Group</th><th scope="col">Where it is</th><th scope="col">Revision</th><th scope="col">Last update</th></tr></thead>
    <tbody>${sorted.map((e) => `<tr>
      <th scope="row"><a href="${esc(e.url)}" rel="noopener">${esc(e.name)}</a></th>
      <td>${esc(e.ietf.group || 'IETF')}</td>
      <td><span class="status s${stage(e.ietf.status)}" title="${esc(e.ietf.status)}">${esc(STAGE_LABEL[stage(e.ietf.status)])}</span><span class="detail">${esc(e.ietf.status)}</span></td>
      <td class="num">${esc(e.ietf.rev)}</td>
      <td class="num"><time datetime="${esc(e.ietf.updatedAt)}">${esc(since(e.ietf.updatedAt, now))}</time></td>
    </tr>`).join('')}</tbody>
  </table>`;
}

// Asset URLs carry a hash of their content, so a CDN never serves an old (or cached 404) copy.
const version = (file) => {
  try { return createHash('sha256').update(readFileSync(path.join(ROOT, 'site', file))).digest('hex').slice(0, 10); } catch { return 'dev'; }
};

// The star count is read once at build time; without it the button just has no number.
export async function fetchStars(repoUrl, token = process.env.GITHUB_TOKEN) {
  try {
    const api = repoUrl.replace('https://github.com/', 'https://api.github.com/repos/');
    const res = await fetch(api, { headers: { accept: 'application/vnd.github+json', ...(token ? { authorization: `Bearer ${token}` } : {}) } });
    if (!res.ok) return null;
    const count = (await res.json()).stargazers_count;
    return Number.isInteger(count) ? count : null;
  } catch {
    return null;
  }
}

export function renderPage(data, { stars = null } = {}) {
  const now = new Date(data.generatedAt).getTime();
  const date = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(now);
  const start = data.entries.filter((e) => e.section === 'Start here');
  const drafts = data.entries.filter((e) => e.ietf && !e.ietf.error);
  const listed = data.entries.filter((e) => e.section !== 'Start here');
  const sections = data.sections.filter((s) => s !== 'Start here');
  const kinds = KINDS.filter((k) => listed.some((e) => e.kind === k));
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Awesome Agent Identity: AI agent and non-human identity, standards tracker and tools</title>
<meta name="description" content="Identity for AI agents and non-human identities: ${data.count} curated standards, IETF drafts with live status, cloud workload identity, open-source tools and platforms. Search, filter and sort; refreshed weekly.">
<meta name="author" content="Aleksei Aleinikov">
<link rel="canonical" href="${PAGES}">
<meta property="og:title" content="Awesome Agent Identity">
<meta property="og:description" content="Who is your AI agent? Standards, a live IETF tracker, open-source tools and platforms for agent and non-human identity.">
<link rel="stylesheet" href="style.css?v=${version('style.css')}">
<script type="application/ld+json">${datasetJsonLd(data)}</script>
</head>
<body>
<header class="top">
  <div class="wrap">
    <p class="crumb"><a href="${REPO}">LF3551/awesome-agent-identity</a></p>
    <h1>Who is your agent?</h1>
    <p class="intro">AI agents read mail, query databases and open pull requests on someone's behalf. Each needs an identity, short-lived credentials, the least privilege that works and a way to be stopped. This is the curated map: standards and the drafts still being written, cloud workload identity, open-source tools and platforms, checked every week.</p>
    <dl class="figures">
      <div><dt>Curated entries</dt><dd>${data.count}</dd></div>
      <div><dt>Open-source projects</dt><dd>${data.githubRepos}</dd></div>
      <div><dt>GitHub stars between them</dt><dd>${compact(data.totalStars)}</dd></div>
      <div><dt>IETF drafts tracked</dt><dd>${data.drafts}</dd></div>
      <div><dt>Data from</dt><dd><time datetime="${esc(data.generatedAt)}">${date}</time></dd></div>
    </dl>
    <p class="actions">
      <a class="button" href="${REPO}">Star the list on GitHub${Number.isInteger(stars) ? ` · ★ ${stars.toLocaleString('en-US')}` : ''}</a>
      <a class="button is-quiet" href="entries.json" download>Download entries.json</a>
      <a class="button is-quiet" href="${REPO}/blob/main/CONTRIBUTING.md">Add a resource</a>
    </p>
  </div>
</header>

<main class="wrap">
  <section class="start" aria-labelledby="start-title">
    <h2 id="start-title">Start here</h2>
    <ol class="cards">${start.map((e) => `<li><a href="${esc(e.url)}" rel="noopener"><span class="card-name">${esc(e.name)}</span><span class="card-desc">${esc(e.description)}</span></a></li>`).join('')}</ol>
  </section>

  <section class="tracking" aria-labelledby="tracker-title">
    <h2 id="tracker-title">Standards tracker</h2>
    <p>Where the IETF drafts for agent and workload identity stand today, from the IETF Datatracker. When one becomes an RFC, it moves to the standards.</p>
    <div class="table-wrap">${tracker(drafts, now)}</div>
  </section>

  <form id="search" class="search" role="search" toolname="search_agent_identity" tooldescription="Search curated resources on AI agent and non-human identity by words in the name or description, optionally of one kind.">
    <label class="field">
      <span>Search</span>
      <input type="search" name="query" placeholder="spiffe, mcp, token exchange, secrets…" autocomplete="off">
    </label>
    <label class="field">
      <span>Kind</span>
      <select name="kind">
        <option value="">All kinds</option>
        ${kinds.map((k) => `<option>${esc(k)}</option>`).join('')}
      </select>
    </label>
    <label class="field">
      <span>Sort</span>
      <select name="sort">
        <option value="list">As in the list</option>
        <option value="stars">Most stars</option>
        <option value="pushed">Recently updated</option>
      </select>
    </label>
  </form>
  <p class="status-line" id="status" aria-live="polite">${listed.length} entries</p>

  ${sections.map((name) => `<section class="group" id="${slug(name)}" data-group="${esc(name)}">
    <h2>${esc(name)}</h2>
    <ul class="entries">${data.entries.map((e, i) => [e, i]).filter(([e]) => e.section === name).map(([e, i]) => row(e, i, now)).join('')}</ul>
  </section>`).join('')}
  <section class="group is-flat" hidden id="flat"><h2>All entries</h2><ul class="entries"></ul></section>
</main>

<section class="wrap cta" aria-labelledby="cta-title">
  <h2 id="cta-title">Found something useful?</h2>
  <p>A star on GitHub helps other people find this list. New entries and fixes are welcome too.</p>
  <p class="actions">
    <a class="button" href="${REPO}">Star on GitHub</a>
    <a class="button is-quiet" href="${REPO}/blob/main/CONTRIBUTING.md">Add an entry</a>
  </p>
</section>
<footer class="wrap foot">
  <p>Maintained by <a href="https://www.alekseialeinikov.com">Aleksei Aleinikov</a>. Built from <a href="${REPO}">the list on GitHub</a> and <a href="entries.json">its dataset</a> (MIT license); draft status from the <a href="https://datatracker.ietf.org/">IETF Datatracker</a>. Commercial entries are listed alphabetically, without endorsement. This page registers WebMCP tools for AI agents: <code>search_agent_identity</code> and <code>list_draft_standards</code>. More lists: <a href="https://lf3551.github.io/awesome-webmcp-sites/">Awesome WebMCP Sites</a>, <a href="https://lf3551.github.io/awesome-wireguard/">Awesome WireGuard</a>, <a href="https://lf3551.github.io/awesome-gcp/">Awesome GCP</a>.</p>
</footer>
<script src="app.js?v=${version('app.js')}" defer></script>
</body>
</html>
`;
}

if (process.argv[1] && process.argv[1].endsWith('build-site.mjs')) {
  const data = JSON.parse(readFileSync(process.argv[2] || 'entries.json', 'utf8'));
  mkdirSync(OUT, { recursive: true });
  writeFileSync(path.join(OUT, 'index.html'), renderPage(data, { stars: await fetchStars(REPO) }));
  writeFileSync(path.join(OUT, 'entries.json'), `${JSON.stringify(data, null, 2)}\n`);
  writeFileSync(path.join(OUT, 'sitemap.xml'), sitemapXml(data));
  for (const file of ['app.js', 'style.css']) copyFileSync(path.join(ROOT, 'site', file), path.join(OUT, file));
  writeFileSync(path.join(OUT, '.nojekyll'), '');
  console.log(`_site/ built: ${data.count} entries, ${data.drafts} drafts tracked`);
}
