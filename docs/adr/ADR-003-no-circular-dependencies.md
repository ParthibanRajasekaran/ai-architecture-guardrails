---
status: accepted
date: 2026-12-27
---

# ADR-003: No circular runtime dependencies

## Context
Circular runtime imports create initialization-order bugs, complicate tree-shaking and testing, and erode clear layer boundaries-especially when AI coding agents introduce quick cross-imports to satisfy a task.

## Decision
Modules in `src/` must not form circular runtime dependency graphs. Type-only circular references (`import type`) are allowed only where they do not create runtime coupling.

## Consequences
- Dependency flow remains acyclic and predictable to reason about and refactor.
- Enforced in CI by the `no-circular` rule in `.dependency-cruiser.js`.
- Shared contracts or types should be extracted into a dedicated module rather than cross-importing siblings.
