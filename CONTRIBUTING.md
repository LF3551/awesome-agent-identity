# Contribution guidelines

Thanks for helping keep this list useful. Pull requests and issues are both welcome.

## What belongs here

- Standards, specifications and IETF drafts about the identity, authentication or authorization of AI agents, workloads and other non-human identities.
- Cloud features that give workloads identity instead of stored keys.
- Open-source projects that are maintained (a commit within the last 12 months) and directly useful for agent or workload identity, secrets or authorization.
- Commercial platforms with documented features for AI agents, MCP or non-human identities, that you can try without a sales call.
- Guides and research that teach something concrete and are still accurate.

## What does not belong here

- General identity products without agent, workload or non-human identity features.
- Marketing pages, affiliate links, or tracking parameters such as `utm_source`.
- Links from a resource's own authors or vendors that do not say so in the pull request, and links sent to many lists at once to build backlinks. Your own work is welcome when you state the affiliation.

## How to add an entry

1. Search the list first: duplicates are rejected.
2. Pick the most specific section. Entries are in alphabetical order inside a section. The **Start here** section is curated by the maintainer.
3. Use this format, one entry per pull request:

   ```markdown
   - [Name](https://example.com/) - Short, factual description that starts with a capital letter and ends with a period.
   ```

4. Describe what it does, not how great it is.
5. If you are the author or work for the vendor, say so in the pull request description.

GitHub repositories that pass the automated check (format, order, not archived, a commit within 12 months, at least two stars, an account older than 30 days) are merged automatically within minutes. Other links get a manual review.

## Show that your project is listed

Once it is in the list, it appears on the [searchable list](https://lf3551.github.io/awesome-agent-identity/), and you can add this badge to your README:

```markdown
[![Listed in Awesome Agent Identity](https://img.shields.io/badge/Listed_in-Awesome_Agent_Identity-5b3fd4)](https://github.com/LF3551/awesome-agent-identity)
```

## Reporting problems

A dead link, a draft that became an RFC, a project that was abandoned or a wrong description: open an issue or send a pull request that fixes it. The weekly data run also reports drafts and repositories that need an update.

## Checks

Pull requests run [awesome-lint](https://github.com/sindresorhus/awesome-lint), a link checker and the entry check. You can run the linter locally with `npx awesome-lint`.

