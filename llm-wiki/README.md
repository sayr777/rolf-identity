# LLM Wiki

> Knowledge base built on [Karpathy's LLM Wiki pattern](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f)

## What is LLM Wiki?

A pattern for building **personal knowledge bases using LLMs** where the LLM incrementally builds and maintains a structured, interlinked collection of markdown files.

### Key Difference from RAG

| RAG | LLM Wiki |
|-----|----------|
| Rediscover from scratch | Knowledge compiled once |
| No accumulation | Compounding artifact |
| Raw documents | Structured wiki |
| Query-time retrieval | Persistent cross-references |

## Architecture

```
llm-wiki/
├── raw/                    # Raw materials (you write)
│   └── llm-wiki-karpathy.md
├── wiki/                   # LLM-generated knowledge
│   ├── index.md            # Content catalog
│   ├── log.md              # Operation log
│   ├── overview.md         # High-level overview
│   ├── sources/            # Source summaries
│   ├── entities/           # Entity pages
│   ├── concepts/           # Concept pages
│   └── analyses/           # Analysis pages
└── CLAUDE.md               # Wiki schema
```

## Topics

### Access Control Models

- **[RBAC](wiki/concepts/concept-rbac.md)** — Role-Based Access Control
- **[ABAC](wiki/concepts/concept-abac.md)** — Attribute-Based Access Control
- **[ReBAC](wiki/concepts/concept-rebac.md)** — Relationship-Based Access Control
- **[DAC](wiki/concepts/concept-dac.md)** — Discretionary Access Control
- **[MAC](wiki/concepts/concept-mac.md)** — Mandatory Access Control
- **[Comparison](wiki/analyses/access-control-comparison.md)** — All models compared
- **[Evolution](wiki/analyses/access-control-evolution.md)** — Historical evolution

### Sources

- [Karpathy's LLM Wiki](wiki/sources/source-llm-wiki-karpathy.md)

### Entities

- [Andrej Karpathy](wiki/entities/entity-andrej-karpathy.md)
- [Obsidian](wiki/entities/entity-obsidian.md)
- [Keycloak](wiki/entities/entity-keycloak.md)

## How to Use

### For Humans
1. Browse the wiki in Obsidian
2. Follow cross-references
3. Check the graph view
4. Ask questions to your LLM agent

### For LLM Agents
1. Read `CLAUDE.md` for schema
2. Read `wiki/index.md` to find topics
3. Drill into specific pages
4. Update wiki when new sources arrive

## Operations

- **Ingest** — Process new sources, update wiki
- **Query** — Search wiki, synthesize answers
- **Lint** — Health-check for contradictions, stale claims

## Community

- [Second Brain Skill](https://github.com/ChavesLiu/second-brain-skill)
- [Link](https://github.com/gowtham0992/link)
- [Kompl](https://github.com/tuirk/Kompl)
- [MindBase](https://github.com/frankchu91/mindbase-llm-wiki)
