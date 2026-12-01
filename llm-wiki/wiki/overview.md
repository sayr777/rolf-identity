---
title: LLM Wiki Overview
date: 2026-11-30
tags: [overview, knowledge-management]
---

# LLM Wiki — Overview

## The Core Idea

A pattern for building **personal knowledge bases using LLMs** where the LLM incrementally builds and maintains a structured, interlinked collection of markdown files.

### Key Difference from RAG

Traditional RAG retrieves relevant chunks at query time and generates answers from scratch each time. **LLM Wiki compiles knowledge once and keeps it current.**

| Aspect | RAG | LLM Wiki |
|--------|-----|----------|
| Knowledge | Raw documents | Compiled wiki |
| Query time | Rediscover from scratch | Cross-references already exist |
| Accumulation | Nothing built up | Compounding artifact |
| Maintenance | None | LLM maintains automatically |

## Three-Layer Architecture

### 1. Raw Sources (`raw/`)
- Curated collection of source documents
- Articles, papers, images, data files
- **Immutable** — LLM reads but never modifies
- Source of truth

### 2. The Wiki (`wiki/`)
- LLM-generated markdown files
- Summaries, entity pages, concept pages
- Comparisons, overview, synthesis
- **LLM owns this layer** — creates, updates, maintains
- Human reads it; LLM writes it

### 3. The Schema (`CLAUDE.md`)
- Document that tells LLM how wiki is structured
- Conventions and workflows
- Co-evolved over time

## Operations

### Ingest
1. Drop new source into `raw/`
2. LLM reads source
3. Discusses key takeaways
4. Writes summary page in `wiki/sources/`
5. Updates index and relevant pages
6. Appends entry to `log.md`

### Query
1. Read `wiki/index.md` first
2. Find relevant pages
3. Synthesize answer with citations
4. File good answers back as new pages

### Lint
- Check for contradictions
- Find stale claims
- Identify orphan pages
- Suggest new questions

## Why This Works

The tedious part of maintaining a knowledge base is **bookkeeping**:
- Updating cross-references
- Keeping summaries current
- Noting contradictions
- Maintaining consistency

**Humans abandon wikis** because maintenance burden grows faster than value.
**LLMs don't get bored** — they can touch 15 files in one pass.

## Use Cases

- **Personal** — goals, health, psychology, journal entries
- **Research** — papers, articles, evolving thesis
- **Reading** — books with character/theme pages
- **Business** — Slack threads, meeting transcripts, project docs
- **Competitive analysis** — tracking competitors over time

## Related Ideas

- **Vannevar Bush's Memex (1945)** — personal curated knowledge store with associative trails
- **NotebookLM** — Google's RAG-based note-taking
- **Obsidian** — markdown-based knowledge base with graph view

## Community Implementations

- [**Second Brain Skill**](https://github.com/ChavesLiu/second-brain-skill) — Lightweight implementation with Claude Code skill
- [**Link**](https://github.com/gowtham0992/link) — Local memory for AI agents with enforced rules
- [**Kompl**](https://github.com/tuirk/Kompl) — Synthesis of traditional wiki and LLM wiki
- [**MindBase**](https://github.com/frankchu91/mindbase-llm-wiki) — Computed memories instead of guessed
- [**Nimbalyst Wiki**](https://github.com/nimbalyst/nimbalyst-wiki) — Plugin for Claude Code and Codex
