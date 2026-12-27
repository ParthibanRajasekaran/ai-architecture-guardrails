# ai-architecture-guardrails

A small, vendor-neutral reference for stopping AI architecture drift before merge. It comes from the talk "Your Copilot Never Attended Design Review".

Review the decision, not the diff. Assistants write plausible code that quietly crosses a boundary your team agreed on. This repo shows how to make those agreements visible to the assistant, mechanically enforced, and hard to weaken.

All rules, ADR numbers and paths are illustrative. Replace them with your own. See [docs/ADOPTING.md](docs/ADOPTING.md) for how to bring this into an existing codebase.

## The model: capture, encode, gate, protect

| Layer | What | Where |
|---|---|---|
| **Capture** | One page of boundaries and reasons, plus ADRs for each decision | `architecture-intent.md`, `docs/adr/` |
| **Tell the agent** | One shared contract for every coding assistant | `AGENTS.md` (Claude Code imports it from `CLAUDE.md`), `.github/copilot-instructions.md`, `.claude/rules/` |
| **Encode** | Invariants that fail the build, name the ADR they protect, and say how to fix it | `.dependency-cruiser.js`, `eslint.config.mjs` |
| **Prove** | Negative tests that plant a violation per rule and require the build to fail | `tests/guardrails/` |
| **Gate** | "Which decision does this touch?" on every PR, plus required checks | `.github/pull_request_template.md`, `.github/workflows/` |
| **Protect** | The guardrails themselves need an owner, so nobody weakens them to get green | `.github/CODEOWNERS`, rulesets, `.claude/` hooks |
| **Expire** | Exceptions are owned, linked to an ADR and time-boxed | `docs/adr/waivers.yaml`, `scripts/check-waivers.mjs` |

## Try it

```bash
npm install
npm run check          # typecheck, lint, architecture rules, waivers, negative tests
```

Now make the controller reach into infrastructure. Add this as the first line of `src/controllers/PaymentController.ts`:

```ts
import { cache } from '../infrastructure/cache';
```

```bash
npm run test:architecture
# error no-controller-to-infrastructure: src/controllers/PaymentController.ts -> src/infrastructure/cache.ts
```

The rule's `comment` names ADR-009 and says what to do instead, so the person (or the assistant) can self-correct from the tool output alone.

## What runs where

| Check | Command | Catches |
|---|---|---|
| Types | `npm run typecheck` | Strict TypeScript errors |
| Lint | `npm run lint` | Raw `fetch` and direct `fetchWithRetry()` (things an import graph cannot see) |
| Boundaries | `npm run test:architecture` | Upward imports across layers, runtime cycles, orphans |
| Waivers | `npm run test:waivers` | Expired, malformed, over-long, or dangling exceptions |
| Rules still bite | `npm run test:guardrails` | A rule that silently stopped matching |

CI runs the same commands (`.github/workflows/architecture.yml`) and adds workflow linting, `zizmor` and `gitleaks` (`.github/workflows/security.yml`). Actions are pinned to full commit SHAs and kept current by Dependabot.

## Trust model for AI agents

Local agent configuration is fast feedback, not a security boundary. A determined or confused agent can route around a hook with a shell command. Authoritative enforcement lives on the server:

1. **Rulesets** on `main`: require a pull request, **require review from Code Owners**, require the `invariants`, `workflow-lint`, `zizmor` and `gitleaks` checks, and require branches to be up to date.
2. **CODEOWNERS** is read from the base branch, so a PR cannot exempt itself from review of the guardrail files.
3. **CI** reruns everything, including the negative tests.

Local layers still earn their keep because they shorten the feedback loop: `.claude/settings.json` denies edits to guardrail files, a `PreToolUse` hook blocks them with an explanation, and a `Stop` hook refuses to finish while checks fail. `.codex/config.toml` keeps Codex in a workspace sandbox without exposing secrets from the environment. See [SECURITY.md](SECURITY.md).

## Known limits

- **Waivers are an audit register, not an override.** `check-waivers` makes exceptions visible and expiring, but a waiver does not by itself exempt a file from dependency-cruiser. Wire exceptions in through a reviewed rule change or a dependency-cruiser baseline, and keep the waiver as the paper trail.
- **Only mechanical rules are enforced.** Trade-offs, rule retirement and deliberate exceptions stay human. Review the rules like code.
- **ADR-011 (cross-service contracts) is prose here.** The sample is a single package. In a monorepo, encode it with a dependency-cruiser regex group such as `^packages/([^/]+)/` forbidding imports into another package's internals.
- dependency-cruiser fits JavaScript and TypeScript. See [docs/ADOPTING.md](docs/ADOPTING.md) for JVM, Python and Go equivalents.

Licence: MIT. See the LICENSE file.
