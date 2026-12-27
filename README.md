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
| **Show** | A clean example to copy next to every ban, and sessions of rules blocking and assistants recovering | `src/controllers/RateController.ts`, `docs/examples/` |
| **Prove** | Negative tests that plant a violation per rule and require the build to fail | `tests/guardrails/` |
| **Gate** | "Which decision does this touch?" on every PR, plus required checks | `.github/pull_request_template.md`, `.github/workflows/` |
| **Protect** | The guardrails themselves need an owner, so nobody weakens them to get green | `.github/CODEOWNERS`, rulesets, `.claude/` hooks |
| **Expire** | Exceptions are owned, linked to an ADR, time-boxed and actually applied | `docs/adr/waivers.yaml`, `scripts/lib/waivers.cjs`, `scripts/check-waivers.mjs` |
| **Reuse** | Commands and path-scoped rules that make good habits one keystroke | `.claude/commands/`, `.claude/rules/`, `.cursor/rules/` |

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

The output includes the rule's `comment`, which names ADR-009 and says what to do instead, so the person (or the assistant) can self-correct from the tool output alone. See [docs/examples/](docs/examples/README.md) for real blocked-then-fixed sessions.

## What runs where

| Check | Command | Catches |
|---|---|---|
| Types | `npm run typecheck` | Strict TypeScript errors |
| Lint | `npm run lint` | Raw `fetch` and direct `fetchWithRetry()` (things an import graph cannot see) |
| Golden path | `npm run test:unit` | The reference controller -> service -> infrastructure example still works |
| Docs | `npm run test:docs` | Instruction files pointing at files that no longer exist |
| PR diff (CI) | `node scripts/check-pr-integrity.mjs` | New suppression comments or focused/skipped tests, for any tool or person |
| Boundaries | `npm run test:architecture` | Upward imports across layers, runtime cycles, orphans |
| Waivers | `npm run test:waivers` | Expired, malformed, over-long, or dangling exceptions |
| Rules still bite | `npm run test:guardrails` | A rule that silently stopped matching |

## Learn more

- [docs/AI-WORKFLOW.md](docs/AI-WORKFLOW.md): ten habits and prompt patterns for using assistants productively with guardrails
- [docs/ADOPTING.md](docs/ADOPTING.md): bring this into an existing codebase
- [docs/PORTING.md](docs/PORTING.md): the same model with ArchUnit, import-linter, Deptrac and go-arch-lint
- [docs/examples/](docs/examples/README.md): rules blocking an assistant and the self-correction that follows
- [.devcontainer/](.devcontainer/README.md): run your assistant in a container, a real boundary
- [docs/adr/ADR-012-guardrails-are-protected.md](docs/adr/ADR-012-guardrails-are-protected.md): why the guardrails protect themselves
- [CONTRIBUTING.md](CONTRIBUTING.md): how to propose changes

## CI

CI runs the same commands (`.github/workflows/architecture.yml`) and adds workflow linting, `zizmor` and `gitleaks` (`.github/workflows/security.yml`) plus dependency review on pull requests.  Actions are pinned to full commit SHAs and kept current by Dependabot.

## Trust model for AI agents

Local agent configuration is fast feedback, not a security boundary. A determined or confused agent can route around a hook with a shell command. Authoritative enforcement lives on the server:

1. **Rulesets** on `main` (definition and apply command in [docs/ruleset/](docs/ruleset/README.md)): require a pull request, **require review from Code Owners**, require the `invariants`, `workflow-lint`, `zizmor`, `gitleaks` and `dependency-review` checks, and require branches to be up to date.
2. **CODEOWNERS** is read from the base branch, so a PR cannot exempt itself from review of the guardrail files.
3. **CI** reruns everything, including the negative tests.

Local layers still earn their keep because they shorten the feedback loop: `.claude/settings.json` denies edits to guardrail files, a `PreToolUse` hook blocks them with an explanation, and a `Stop` hook refuses to finish while checks fail. `.codex/config.toml` (keys checked against the Codex config schema) keeps Codex in an offline workspace sandbox without exposing secrets from the environment. See [SECURITY.md](SECURITY.md).

## Known limits

- **Waivers exempt one file from one rule, for a limited time.** An unexpired entry in `docs/adr/waivers.yaml` is applied by dependency-cruiser, and an expired one stops applying so the violation fails again. Waivers only cover dependency-cruiser rules, not ESLint rules or TypeScript errors.
- **Only mechanical rules are enforced.** Trade-offs, rule retirement and deliberate exceptions stay human. Review the rules like code.
- **ADR-011 (cross-service contracts) is prose here.** The sample is a single package. In a monorepo, encode it with a dependency-cruiser regex group such as `^packages/([^/]+)/` forbidding imports into another package's internals.
- dependency-cruiser fits JavaScript and TypeScript. See [docs/ADOPTING.md](docs/ADOPTING.md) for JVM, Python and Go equivalents.

## Use it as a template

This is a GitHub template repository: choose **Use this template**, then replace the sample layers, ADRs and `CODEOWNERS` handle with your own. `.nvmrc` pins Node 22 to match CI.

Licence: MIT. See the LICENSE file.
