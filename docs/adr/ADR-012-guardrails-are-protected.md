---
status: accepted
date: 2026-12-27
---

# ADR-012: Guardrails are protected and exceptions expire

## Context
A guardrail that its own author can quietly loosen is not a guardrail. Assistants optimise for a green build, and the shortest path to green is often to edit the rule, add a suppression comment, or skip a hook.

## Decision
- Files that define or enforce guardrails are owned by an architecture owners group through `CODEOWNERS`, and changing them requires Code Owner review on a protected branch.
- Agents may not edit them, add inline suppressions, or bypass hooks. A policy change needs a linked ADR.
- Exceptions are waivers in `docs/adr/waivers.yaml`: one file, one rule, an owner, a linked ADR, and an expiry no more than 180 days out. Expired waivers stop applying and the violation fails the build again.
- Local agent config (hooks, permission deny lists) is feedback only. Server-side rulesets and CI are the authority.

## Consequences
- Loosening a rule is a visible, reviewed decision with a paper trail.
- Legacy debt is tracked and shrinks on a clock instead of being hidden.
- Enforced by `CODEOWNERS`, the main-branch ruleset (`docs/ruleset/main.json`), `npm run test:waivers` and the waiver tests in `tests/guardrails/`.
