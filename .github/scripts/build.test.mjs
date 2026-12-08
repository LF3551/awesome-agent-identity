import test from 'node:test';
import assert from 'node:assert/strict';
import { buildDataset, draftOf, draftStatus, needsAttention, repoOf, rfcFrom } from './build-data.mjs';
import { STAGE_LABEL, compact, datasetJsonLd, renderPage, stage } from './build-site.mjs';

const README = `# Awesome Agent Identity

## Contents

- [Secrets management](#secrets-management)

## Start here

- [Read me first](https://example.com/first) - The first read.

## Standards in progress

- [Transaction Tokens](https://datatracker.ietf.org/doc/draft-ietf-oauth-transaction-tokens/) - Tokens for call chains.

## Secrets management

- [Vault <b>](https://github.com/hashicorp/vault) - Secrets with <script>.

## Contributing

- [Not an entry](https://example.com/x) - Text.
`;
const repo = async (r) => ({ repo: r, stars: 36618, forks: 1, pushedAt: '2026-12-01T00:00:00Z', archived: false, language: 'Go', license: null, topics: [] });
const draft = async (name) => ({ draft: name, rev: '11', updatedAt: '2026-08-21T00:00:00Z', group: 'OAUTH', status: 'WG Consensus: Waiting for Write-Up', rfc: null });

test('url helpers', () => {
  assert.equal(repoOf('https://github.com/spiffe/spire'), 'spiffe/spire');
  assert.equal(repoOf('https://spiffe.io/'), null);
  assert.equal(draftOf('https://datatracker.ietf.org/doc/draft-ietf-wimse-arch/'), 'draft-ietf-wimse-arch');
  assert.equal(draftOf('https://datatracker.ietf.org/wg/wimse/about/'), null);
});

test('draft status: RFC first, then the IESG stage, then the working group stage', () => {
  const st = (type, slug, name) => ({ type: `/api/v1/name/doctypename/${type}/`, slug, name });
  assert.equal(draftStatus({ rfc_number: 9999 }, []), 'RFC 9999');
  assert.equal(draftStatus({}, [st('draft', 'active', 'Active'), st('draft-iesg', 'idexists', 'I-D Exists'), st('draft-stream-ietf', 'wg-doc', 'WG Document')]), 'WG Document');
  assert.equal(draftStatus({}, [st('draft-iesg', 'ad-eval', 'AD Evaluation'), st('draft-stream-ietf', 'sub-pub', 'Submitted to IESG for Publication')]), 'AD Evaluation');
});

test('a published draft is found through its revision history', () => {
  assert.equal(rfcFrom({ state: 'RFC', rev_history: [{ name: 'draft-x', rev: '11' }, { name: 'rfc10070', rev: 'rfc10070' }] }), 10070);
  assert.equal(rfcFrom({ state: 'Active', rev_history: [{ name: 'draft-x' }] }), null);
});

test('drafts that need a change in the list are reported', () => {
  assert.match(needsAttention({ status: 'RFC 10070', rfc: 10070 }), /RFC 10070/);
  assert.match(needsAttention({ status: 'Dead WG Document' }), /replace or remove/);
  assert.equal(needsAttention({ status: 'WG Document' }), null);
  assert.equal(needsAttention({ error: 'not found' }), null);
});

test('stages: working group states are not mistaken for IESG ones', () => {
  const label = (s) => STAGE_LABEL[stage(s)];
  assert.equal(label('WG Consensus: Waiting for Write-Up'), 'Finishing in the working group');
  assert.equal(label('Waiting for Writeup'), 'With the IESG');
  assert.equal(label('RFC Ed Queue'), 'Approved, being edited');
  assert.equal(label('RFC 10070'), 'Published');
  assert.equal(label('Dead WG Document'), 'Stopped');
});

test('dataset and page: sections, kinds, escaping, tracker, tools', async () => {
  const d = await buildDataset(README, { fetchRepo: repo, fetchDraft: draft });
  d.generatedAt = '2026-12-08T06:00:00Z';
  assert.deepEqual(d.entries.map((e) => [e.name, e.kind]), [['Read me first', 'Guide'], ['Transaction Tokens', 'Draft'], ['Vault <b>', 'Open source']]);
  assert.equal(d.drafts, 1);
  assert.equal(d.attention.length, 0);
  const html = renderPage(d);
  assert.match(html, /Vault &lt;b&gt;/);
  assert.doesNotMatch(html, /Secrets with <script>/);
  assert.match(html, /Finishing in the working group/);
  assert.match(html, /toolname="search_agent_identity"/);
  assert.match(html, /★ 37k/);
  assert.equal(JSON.parse(datasetJsonLd(d)).creator.name, 'Aleksei Aleinikov');
  assert.equal(compact(408962), '409k');
});
