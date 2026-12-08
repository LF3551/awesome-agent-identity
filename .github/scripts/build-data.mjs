// Builds entries.json: every entry of the list with live data.
//   - GitHub repositories: stars, forks, last push, language, license, archived
//   - IETF drafts (datatracker.ietf.org/doc/draft-...): revision, last update, working group, status
// Run weekly and after list changes:  GITHUB_TOKEN=... node .github/scripts/build-data.mjs [entries.json]
import { readFileSync, writeFileSync } from 'node:fs';
import { parseEntries } from './validate-pr.mjs';

// Sections that describe the list rather than list resources.
export const NOT_ENTRIES = new Set(['Contents', 'Use the data', 'Contributing']);

// What kind of resource each section holds, for filters and badges on the list page.
export const KIND_OF = {
  'Start here': 'Guide',
  'Standards and specifications': 'Standard',
  'Standards in progress': 'Draft',
  'Cloud workload identity': 'Cloud',
  'Workload identity and certificates': 'Open source',
  'Secrets management': 'Open source',
  'Authorization and policy': 'Open source',
  'OAuth and identity providers': 'Open source',
  'Secret scanning': 'Open source',
  'Agent access to tools and APIs': 'Open source',
  'Identity platforms for AI agents': 'Commercial',
  'Non-human identity security': 'Commercial',
  'Guides and research': 'Guide',
  Communities: 'Community',
};

export const repoOf = (url) => {
  const m = /^https:\/\/github\.com\/([^/]+)\/([^/#?]+?)(?:\.git)?\/?$/i.exec(url);
  return m ? `${m[1]}/${m[2]}` : null;
};
export const draftOf = (url) => /^https:\/\/datatracker\.ietf\.org\/doc\/(draft-[a-z0-9-]+?)\/?$/i.exec(url)?.[1] ?? null;

const headers = (extra = {}) => ({ 'User-Agent': 'awesome-agent-identity-data', Accept: 'application/json', ...extra });

async function github(repo) {
  const res = await fetch(`https://api.github.com/repos/${repo}`, {
    headers: headers({ Accept: 'application/vnd.github+json', ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}) }),
  });
  if (!res.ok) return { error: `HTTP ${res.status}` };
  const r = await res.json();
  return {
    repo: r.full_name,
    stars: r.stargazers_count,
    forks: r.forks_count,
    pushedAt: r.pushed_at,
    archived: r.archived,
    language: r.language,
    license: r.license?.spdx_id && r.license.spdx_id !== 'NOASSERTION' ? r.license.spdx_id : null,
    topics: (r.topics || []).slice(0, 8),
  };
}

const DT = 'https://datatracker.ietf.org';
const cache = new Map();
async function dt(path) {
  if (!cache.has(path)) {
    cache.set(path, fetch(`${DT}${path}${path.includes('?') ? '&' : '?'}format=json`, { headers: headers() })
      .then((r) => (r.ok ? r.json() : null)).catch(() => null));
  }
  return cache.get(path);
}

// The most telling state of a draft: published as an RFC, then the IESG stage, then the working group stage.
export function draftStatus(doc, states) {
  if (doc.rfc_number) return `RFC ${doc.rfc_number}`;
  const by = (type) => states.find((s) => s && s.type.endsWith(`/${type}/`));
  const iesg = by('draft-iesg');
  if (iesg && iesg.slug !== 'idexists') return iesg.name;
  const wg = by('draft-stream-ietf');
  if (wg) return wg.name;
  const draft = by('draft');
  return draft ? draft.name : 'Active';
}

// A published draft's RFC is the last entry of its revision history (the REST API does not link them).
export function rfcFrom(summary) {
  if (summary?.state !== 'RFC') return null;
  const entry = [...(summary.rev_history || [])].reverse().find((r) => /^rfc\d+$/.test(r.name));
  return entry ? Number(entry.name.slice(3)) : null;
}

// Drafts that need a change in the list: published (move to standards), dead, replaced or expired.
export function needsAttention(ietfData) {
  if (!ietfData || ietfData.error) return null;
  if (ietfData.rfc) return `published as RFC ${ietfData.rfc}: move it to Standards and specifications`;
  if (/^Dead|Replaced|Expired|Withdrawn/i.test(ietfData.status)) return `${ietfData.status}: replace or remove it`;
  return null;
}

async function ietf(name) {
  const [doc, summary] = await Promise.all([dt(`/api/v1/doc/document/${name}/`), dt(`/doc/${name}/doc.json`)]);
  if (!doc) return { error: 'not found' };
  const [states, group] = await Promise.all([
    Promise.all((doc.states || []).map((uri) => dt(uri))),
    doc.group ? dt(doc.group) : null,
  ]);
  const rfc = rfcFrom(summary);
  const replaced = summary?.state === 'Replaced';
  return {
    draft: name,
    rev: doc.rev,
    updatedAt: doc.time,
    group: group?.acronym ? group.acronym.toUpperCase() : null,
    status: rfc ? `RFC ${rfc}` : replaced ? 'Replaced' : draftStatus(doc, states),
    rfc,
    expires: doc.expires,
  };
}

export async function buildDataset(readme, { fetchRepo = github, fetchDraft = ietf } = {}) {
  const items = parseEntries(readme).filter((e) => !NOT_ENTRIES.has(e.section));
  const entries = [];
  for (let i = 0; i < items.length; i += 6) {
    const batch = items.slice(i, i + 6);
    entries.push(...await Promise.all(batch.map(async (e) => {
      const repo = repoOf(e.url);
      const draft = draftOf(e.url);
      return {
        name: e.name,
        url: e.url,
        section: e.section,
        kind: KIND_OF[e.section] || 'Other',
        description: e.desc,
        github: repo ? await fetchRepo(repo) : null,
        ietf: draft ? await fetchDraft(draft) : null,
      };
    })));
  }
  const repos = entries.filter((e) => e.github && !e.github.error);
  const attention = entries
    .map((e) => ({ name: e.name, url: e.url, reason: needsAttention(e.ietf) || (e.github?.archived ? 'repository archived: replace or remove it' : null) }))
    .filter((a) => a.reason);
  return {
    source: 'https://github.com/LF3551/awesome-agent-identity',
    generatedAt: new Date().toISOString(),
    count: entries.length,
    githubRepos: repos.length,
    totalStars: repos.reduce((n, e) => n + (e.github.stars || 0), 0),
    drafts: entries.filter((e) => e.ietf && !e.ietf.error).length,
    sections: [...new Set(entries.map((e) => e.section))],
    attention,
    entries,
  };
}

if (process.argv[1] && process.argv[1].endsWith('build-data.mjs')) {
  const data = await buildDataset(readFileSync('README.md', 'utf8'));
  writeFileSync(process.argv[2] || 'entries.json', `${JSON.stringify(data, null, 2)}\n`);
  // The weekly run turns these into an issue for the maintainer.
  const lines = data.attention.map((a) => `- [${a.name}](${a.url}): ${a.reason}`);
  writeFileSync('attention.md', lines.length ? `Entries that need an update, found by the weekly data run:\n\n${lines.join('\n')}\n` : '');
  if (process.env.GITHUB_OUTPUT) writeFileSync(process.env.GITHUB_OUTPUT, `attention=${lines.length}\n`, { flag: 'a' });
  console.log(`${data.count} entries, ${data.githubRepos} repositories (${data.totalStars} stars), ${data.drafts} IETF drafts`);
}
