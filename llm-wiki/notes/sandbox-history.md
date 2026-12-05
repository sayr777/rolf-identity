---
title: Wiki Operation Log
date: 2026-11-30
tags: [log, operations]
---

# Wiki Log — Chronological Record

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

## [2026-12-04] design — ROLF organizational access model
- Added analyses/rolf-access-control-model.md
- Documented legal entities, head office, branches, dealer centers and departments
- Documented roles, permissions, brands, multi-site assignments, schedules, shifts and devices
- Documented SAP HR as the HR source of truth and CRM as the owner of user_groups, roles and CRM dealer-center scope
- Documented provisioning, identity mapping by personnel number, effective dates and backend/frontend enforcement
- Documented the target SAP HR → CRM → Keycloak JWT integration and claims contract
- Documented DC-specific operational groups with scoped brand sets and JWT data minimization
- Added 20 synthetic CRM-oriented users, operational groups and Keycloak realm structure documentation
- Expanded the seed to 30 synthetic users and 14 operational groups to cover departments, directions, dealer centers, devices and work schedules
- Created and documented isolated realms: rolf-local, rolf-dev, rolf-int, rolf-qa, rolf-uat, rolf-stage and rolf-prod; renamed auth-sandbox to rolf-local
- Enabled mandatory FreeOTP+/TOTP enrollment for all synthetic mechanic accounts in every realm
- Added local Kafka and Kafka topic contract for authentication, sessions, user lifecycle, attributes, work schedules and security alerts
- Added CRM dealer-center dictionary: DC-001 ДЦ Пулково, DC-002 ДЦ Вешки, DC-003 ДЦ Алтуфьево, with BMW, TOYOTA, KIA, LADA and MOSKVICH brands
- уточнено владение операционными группами: SAP HR создаёт и изменяет каталог и штатные назначения; временные и постоянные переводы проходят как версионируемые assignment-события, Keycloak хранит только проекцию
- Added the page to wiki/index.md and the web wiki manifest

## [2026-12-05] ingest — Auth Sandbox UI and Credentials
- Added wiki/access-ui.md with UI links and demo credentials
- Updated wiki/index.md with [[access-ui]] link
- Documented Keycloak admin console, OIDC endpoints, and demo/synthetic users
