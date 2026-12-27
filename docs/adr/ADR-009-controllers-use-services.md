---
status: accepted
date: 2026-10-17
---

# ADR-009: Controllers use application services only

Illustrative example: replace the layers and paths with your own.

## Context
Controllers that reach into infrastructure (cache, database) make behaviour hard to test and hard to change. Coding assistants tend to take the shortest path to a working diff, which is often a direct import across a layer.

## Decision
Dependencies flow one way: controllers -> services -> infrastructure. Controllers depend on application services only. Services own infrastructure access. Nothing points back up the stack.

## Consequences
- Infrastructure can change without touching controllers.
- Enforced by `no-controller-to-infrastructure`, `no-service-to-controller`, `no-infrastructure-to-service` and `no-infrastructure-to-controller` in `.dependency-cruiser.js`. Each rule has a negative test in `tests/guardrails/`.
