---
description: Schema for LLM Wiki — how to maintain the knowledge base
---

# LLM Wiki Schema

## Architecture

Three-layer architecture:

1. **Raw sources** (`raw/`) — immutable source documents. LLM reads but never modifies.
2. **Wiki** (`wiki/`) — LLM-generated markdown files. Summaries, entities, concepts, comparisons.
3. **Schema** (this file) — tells LLM how the wiki is structured.

## Directory Structure

```
llm-wiki/
├── raw/                    # Raw materials (you write, LLM reads only)
│   └── *.md / *.pdf        # Source documents
├── wiki/                   # LLM-generated knowledge base
│   ├── index.md            # Content catalog with links and summaries
│   ├── log.md              # Chronological operation log
│   ├── overview.md         # High-level overview of the wiki
│   ├── conventions.md      # Usage conventions and preferences
│   ├── sources/            # Summary pages for each source
│   ├── entities/           # Entity pages (people, organizations, tools)
│   ├── concepts/           # Concept pages (theories, methods, patterns)
│   └── analyses/           # Analysis pages (comparisons, syntheses)
└── CLAUDE.md               # This file — wiki schema
```

## Operations

### Ingest
When you drop a new source into `raw/`:
1. Read the source document
2. Discuss key takeaways
3. Write a summary page in `wiki/sources/`
4. Update `wiki/index.md` with new entry
5. Update relevant entity and concept pages
6. Append entry to `wiki/log.md`

### Query
When answering questions:
1. Read `wiki/index.md` first to find relevant pages
2. Drill into specific pages as needed
3. Synthesize answer with citations
4. File good answers back as new wiki pages

### Lint
Periodically check for:
- Contradictions between pages
- Stale claims superseded by newer sources
- Orphan pages with no inbound links
- Missing cross-references
- Data gaps

## Conventions

- Use wikilink syntax `[[page-name]]` for cross-references
- Each page should have YAML frontmatter with `title`, `date`, `tags`
- Sources pages should include citation numbers `[1]`, `[2]`
- Maintain chronological order in `log.md`
- Keep pages concise — aim for 1-3 pages of content max
