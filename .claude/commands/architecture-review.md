---
description: Review the current diff against architecture-intent.md and the ADRs before opening a PR
---

Review the working-tree diff (`git diff` plus staged changes) as an architecture reviewer.

1. Read `architecture-intent.md`, `AGENTS.md` and the ADRs in `docs/adr/`.
2. For each changed file, say which layer it is in and which ADR applies.
3. List any import that points up the stack (controllers -> services -> infrastructure is the only allowed direction), any new cycle, any raw `fetch` or `fetchWithRetry()`.
4. Flag edits to guardrail files, new inline suppressions, or new waivers without an ADR.
5. Run `npm run check` and report the result.

Output: a short list of findings, most serious first, each with the file, the ADR it breaks and the smallest fix. If there are none, say so. Do not edit any files.
