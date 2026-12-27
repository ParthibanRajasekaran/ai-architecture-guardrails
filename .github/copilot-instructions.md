# Copilot Instructions

Read and follow the repository's single-source-of-truth contract before proposing or editing code:

1. `AGENTS.md` - commands, hard rules, and code review rules.
2. `architecture-intent.md` - architectural boundaries and rationale.
3. `docs/adr/` - Architecture Decision Records and time-boxed waivers (`docs/adr/waivers.yaml`).

Do not weaken guardrail configs (`.dependency-cruiser.js`, `tsconfig.json`, `eslint.config.mjs`, `.github/workflows/*`), add inline suppressions (`eslint-disable`, `@ts-ignore`), or bypass checks.
