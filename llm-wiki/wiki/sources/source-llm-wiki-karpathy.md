---
title: LLM Wiki by Andrej Karpathy
date: 2026-11-30
tags: [source, llm-wiki, knowledge-management]
---

# Source: LLM Wiki by Andrej Karpathy

**Date:** April 4, 2026  
**Author:** [@karpathy](https://github.com/karpathy)  
**Source:** [GitHub Gist](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f)  
**Stars:** 5,000+  
**Forks:** 5,000+

## Summary

Andrej Karpathy's LLM Wiki is a pattern for building personal knowledge bases using LLMs. Instead of traditional RAG where the LLM rediscovers knowledge from scratch on every question, the LLM **incrementally builds and maintains a persistent wiki** — a structured, interlinked collection of markdown files.

## Key Points

### Core Innovation
- **Persistent, compounding artifact** — knowledge is compiled once and kept current
- **Cross-references already exist** — no need to find and piece together fragments
- **LLM does the grunt work** — summarizing, cross-referencing, filing, bookkeeping
- **Human in charge of sourcing** — curation, exploration, asking right questions

### Architecture
1. **Raw sources** — immutable source documents (articles, papers, images)
2. **The wiki** — LLM-generated markdown files (summaries, entities, concepts)
3. **The schema** — configuration file telling LLM how to maintain wiki

### Operations
- **Ingest** — process new sources, update wiki pages, maintain cross-references
- **Query** — search wiki, synthesize answers with citations
- **Lint** — health-check for contradictions, stale claims, orphan pages

### Use Cases
- Personal tracking (goals, health, psychology)
- Research (papers, articles, evolving thesis)
- Reading (books with character/theme pages)
- Business (Slack threads, meeting transcripts)
- Competitive analysis, due diligence, trip planning

## Community Impact

This gist sparked a whole ecosystem of implementations:

- **Second Brain Skill** — Claude Code skill for wiki maintenance
- **Link** — Local memory with enforced rules and governance
- **Kompl** — Synthesis of traditional wiki and LLM wiki
- **MindBase** — Computed memories instead of guessed
- **Nimbalyst Wiki** — Plugin for Claude Code and Codex

## Key Insight from Comments

> "In our implementation, most LLM calls during ingest weren't writing but deciding (which folder, same subject as an existing note, merge or not, what to link). Those decisions took about 72% of the LLM tokens."  
> — [@sassarini-marco](https://github.com/sassarini-marco), Oct 2026

## Relevance to Access Control

While the original gist focuses on knowledge management, the **wiki pattern** can be applied to maintain access control policies:
- Track RBAC roles and permissions
- Document ABAC attributes and policies
- Map ReBAC relationships between entities
- Record DAC ownership and delegation chains
- Log MAC security labels and clearance levels

This makes LLM Wiki an excellent tool for **maintaining complex access control systems** where policies evolve over time and need to be consistently updated across multiple documents.
