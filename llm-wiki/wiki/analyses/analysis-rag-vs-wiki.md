---
title: RAG and LLM Wiki Comparison
date: 2026-11-30
tags: [analysis, rag, llm-wiki]
---

# RAG and LLM Wiki

RAG and an LLM-maintained wiki solve related but different problems. RAG retrieves
source fragments at query time, while the wiki pattern incrementally maintains a
human-readable synthesis between queries.[1]

| Aspect | RAG | LLM Wiki |
|---|---|---|
| Primary artifact | Searchable source chunks | Maintained Markdown pages |
| Work timing | Mostly at query time | Mostly during ingest and maintenance |
| Traceability | Depends on retrieval citations | Depends on page-level citations |
| Best fit | Large, changing source collections | Curated knowledge that benefits from synthesis |
| Main risk | Missing relevant chunks | Stale or over-synthesized pages |

The approaches can be combined: RAG can locate raw evidence, while the wiki stores
reviewed synthesis. The raw source remains authoritative in both cases.

## References

1. [[source-llm-wiki-karpathy]]
