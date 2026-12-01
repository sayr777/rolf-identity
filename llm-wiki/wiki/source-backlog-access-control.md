---
title: Access Control Source Backlog
date: 2026-12-01
tags: [sources, backlog, access-control]
---

# Access Control Source Backlog

The access-control concept pages currently lack corresponding immutable documents
under `raw/`. The following primary or authoritative sources were verified as
available on 2026-12-01. A human maintainer should select and place copies in
`raw/`; only then should the concept pages be re-ingested with numbered citations.

| Topic | Candidate source | Supports | Status |
|---|---|---|---|
| RBAC | [NIST RBAC project and primary references](https://csrc.nist.gov/projects/role-based-access-control) | [[concept-rbac]], history and standard model | Awaiting raw copy |
| ABAC | [NIST SP 800-162](https://doi.org/10.6028/NIST.SP.800-162) | [[concept-abac]], formal definition and considerations | Awaiting raw copy |
| ReBAC | [Zanzibar: Google's Consistent, Global Authorization System](https://research.google/pubs/zanzibar-googles-consistent-global-authorization-system/) | [[concept-rebac]], relationship tuples and large-scale authorization | Awaiting raw copy |
| DAC | [NIST DAC glossary and cited publications](https://csrc.nist.gov/glossary/term/discretionary_access_control) | [[concept-dac]], authoritative definitions | Awaiting raw copy |
| MAC | [NIST MAC glossary and cited publications](https://csrc.nist.gov/glossary/term/mandatory_access_control) | [[concept-mac]], labels, central authority and constraints | Awaiting raw copy |

## Ingest checklist

1. Confirm redistribution and storage terms for each selected document.
2. Save the original document under `raw/` without editing it.
3. Create one source page per raw document under `wiki/sources/`.
4. Replace unsupported claims in concept and analysis pages with cited claims.
5. Record the ingest in [[log]] and remove the completed backlog row.
