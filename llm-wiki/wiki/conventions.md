---
title: Wiki Conventions
date: 2026-11-30
tags: [conventions, maintenance]
---

# Wiki Conventions

## Page structure

- Every page starts with YAML frontmatter containing `title`, `date`, and `tags`.
- Filenames use lowercase kebab-case.
- Internal references use Obsidian wikilink syntax with a filename without its extension.
- Claims derived from raw material include numbered citations.

## Source handling

- Files under `raw/` are immutable.
- A source page identifies the corresponding raw document and external origin.
- Analysis distinguishes sourced facts from interpretation.
- Unsupported or time-sensitive claims are marked for verification instead of guessed.

## Maintenance

- Every ingest updates [[index]] and [[log]].
- New links must resolve to an existing page.
- Concise pages are preferred; detailed comparisons belong under `analyses/`.
