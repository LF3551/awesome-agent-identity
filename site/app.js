// Search, filters and sorting for the showcase, and its WebMCP tools. Data comes from
// entries.json; text from the list is only ever set with textContent.
(() => {
  const form = document.getElementById('search');
  const { query, kind, sort } = form.elements;
  const status = document.getElementById('status');
  const rows = [...document.querySelectorAll('.entry')];
  const groups = [...document.querySelectorAll('.group:not(.is-flat)')];
  const flat = document.getElementById('flat');
  const homes = new Map(rows.map((row) => [row, row.parentElement]));

  function apply() {
    const words = query.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const only = kind.value;
    const order = sort.value;
    let shown = 0;
    for (const row of rows) {
      const match = (!only || row.dataset.kind === only) && words.every((w) => row.dataset.search.includes(w));
      row.hidden = !match;
      if (match) shown++;
    }
    if (order === 'list') {
      for (const row of [...rows].sort((a, b) => a.dataset.order - b.dataset.order)) homes.get(row).appendChild(row);
      flat.hidden = true;
      for (const group of groups) group.hidden = !group.querySelector('.entry:not([hidden])');
    } else {
      const key = order === 'stars' ? 'stars' : 'pushed';
      const list = flat.querySelector('ul');
      for (const row of [...rows].sort((a, b) => Number(b.dataset[key]) - Number(a.dataset[key]))) list.appendChild(row);
      for (const group of groups) group.hidden = true;
      flat.hidden = false;
      flat.querySelector('h2').textContent = order === 'stars' ? 'Most stars' : 'Recently updated';
    }
    status.textContent = shown === rows.length ? `${rows.length} entries` : `${shown} of ${rows.length} entries`;
    const params = new URLSearchParams();
    if (query.value.trim()) params.set('q', query.value.trim());
    if (only) params.set('kind', only);
    if (order !== 'list') params.set('sort', order);
    history.replaceState(null, '', params.size ? `?${params}` : location.pathname);
  }

  const initial = new URLSearchParams(location.search);
  query.value = initial.get('q') || '';
  kind.value = initial.get('kind') || '';
  sort.value = ['stars', 'pushed'].includes(initial.get('sort')) ? initial.get('sort') : 'list';
  query.addEventListener('input', apply);
  kind.addEventListener('change', apply);
  sort.addEventListener('change', apply);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    apply();
    if (event.agentInvoked && typeof event.respondWith === 'function') {
      event.respondWith(data.then((d) => JSON.stringify(searchEntries(d, { query: query.value, kind: kind.value }))));
    }
  });
  if (query.value || kind.value || sort.value !== 'list') apply();

  // --- WebMCP: agents can search the list and read the standards tracker ---
  const data = fetch('entries.json').then((r) => r.json());
  const brief = (e) => ({
    name: e.name, url: e.url, kind: e.kind, section: e.section, description: e.description,
    stars: e.github?.stars ?? null, lastCommit: e.github?.pushedAt ?? null, ietfStatus: e.ietf?.status ?? null,
  });
  function searchEntries(d, { query: q = '', kind: k = '', limit = 20 } = {}) {
    const words = String(q).toLowerCase().split(/\s+/).filter(Boolean);
    return d.entries
      .filter((e) => (!k || e.kind === k) && words.every((w) => [e.name, e.description, e.section, e.kind].join(' ').toLowerCase().includes(w)))
      .slice(0, Math.min(Number(limit) || 20, 50))
      .map(brief);
  }
  const reply = (value) => ({ content: [{ type: 'text', text: JSON.stringify(value) }] });
  const tools = [
    {
      name: 'search_agent_identity',
      description: 'Search a curated list of resources on AI agent and non-human identity: standards, IETF drafts, cloud workload identity, open-source tools, commercial platforms and guides. Returns each with its URL, kind, description, GitHub stars and IETF status where available.',
      inputSchema: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Words to match, for example "spiffe", "mcp oauth" or "secrets".' },
          kind: { type: 'string', enum: ['Standard', 'Draft', 'Cloud', 'Open source', 'Commercial', 'Guide', 'Community'], description: 'Only entries of this kind.' },
          limit: { type: 'number', description: 'At most this many results (default 20, max 50).' },
        },
      },
      execute: async (args = {}) => reply(searchEntries(await data, args)),
    },
    {
      name: 'list_draft_standards',
      description: 'List the IETF drafts on agent and workload identity tracked by the list, with each draft\'s working group, status, revision and last update.',
      inputSchema: { type: 'object', properties: {} },
      execute: async () => reply((await data).entries.filter((e) => e.ietf && !e.ietf.error).map((e) => ({
        name: e.name, url: e.url, group: e.ietf.group, status: e.ietf.status, revision: e.ietf.rev, updatedAt: e.ietf.updatedAt,
      }))),
    },
  ];
  const mc = document.modelContext || navigator.modelContext;
  if (mc && typeof mc.registerTool === 'function') tools.forEach((t) => mc.registerTool(t));
  else if (mc && typeof mc.provideContext === 'function') mc.provideContext({ tools });
})();
