---
title: Wiki Operation Log
date: 2026-11-30
tags: [log, operations]
---

# Wiki Log — Chronological Record

## [2026-12-05] update — FreeOTP+ on the local portal
- Documented first-time QR or manual setup, returning-user sign-in and the Account Console audience check in [[keycloak-authentication-flows]].

## [2026-12-04] audit — Wiki correctness review
- Verified frontmatter, manifest coverage, wikilinks and Mermaid diagrams
- Documented the access portal architecture and DFD
- Added the corporate email contract and corrected LAN/HTTPS Keycloak URLs

## [2026-11-30] init — LLM Wiki initialized
- Created wiki structure following Karpathy's pattern
- Three-layer architecture: raw/, wiki/, CLAUDE.md
- Operations: Ingest, Query, Lint defined

## [2026-11-30] ingest — Karpathy LLM Wiki Gist
- Source: https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f
- Created wiki/sources/source-llm-wiki-karpathy.md
- Updated wiki/index.md
- Updated wiki/overview.md

## [2026-11-30] ingest — Access Control Models
- Created concept pages for all five models:
  - wiki/concepts/concept-rbac.md
  - wiki/concepts/concept-abac.md
  - wiki/concepts/concept-rebac.md
  - wiki/concepts/concept-dac.md
  - wiki/concepts/concept-mac.md
- Created analyses/access-control-comparison.md
- Created analyses/access-control-evolution.md

## [2026-11-30] ingest — Entities
- Created entity pages:
  - wiki/entities/entity-andrej-karpathy.md
  - wiki/entities/entity-obsidian.md
  - wiki/entities/entity-keycloak.md

## [2026-11-30] lint — Structure repaired
- Added required YAML frontmatter to all wiki pages
- Fixed broken index links
- Added wiki/conventions.md
- Added analyses/analysis-rag-vs-wiki.md

## [2026-12-01] lint — Access-control provenance backlog
- Verified authoritative NIST and Google Research source locations
- Added wiki/source-backlog-access-control.md
- Left raw/ unchanged according to the immutable source-layer rule

## [2026-12-01] ingest — Keycloak entity catalog
- Added a map of public administrative entities and their relationships
- Added articles about realms, users, groups, roles and clients
- Added articles about scopes/mappers, identity providers and federation
- Added articles about authentication flows, sessions, tokens and credentials
- Added articles about Authorization Services, organizations, events and themes
- Linked the catalog from the Keycloak entity page and wiki index

## [2026-12-01] maintenance — English-only wiki
- Translated the complete Keycloak entity catalog into English
- Translated wiki navigation, search, loading, and error messages
- Verified that no Cyrillic text remains in the wiki content or reader UI

## [2026-12-05] Consolidation — ROLF Identity
- The portal, Figma demo and sandbox share the same articles and browser catalog.
- Added [[access-ui]], [[kafka-topics]] and [[container-capacity]]; distinguished deployed services from CRM design and prototype screens.
- Preserved sandbox source notes separately from the published handbook.
