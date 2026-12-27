# AI Architecture Guardrails

**Stop AI-generated code from quietly breaking your architecture, before it merges.**

[![architecture](https://github.com/ParthibanRajasekaran/ai-architecture-guardrails/actions/workflows/architecture.yml/badge.svg)](https://github.com/ParthibanRajasekaran/ai-architecture-guardrails/actions/workflows/architecture.yml)
[![security](https://github.com/ParthibanRajasekaran/ai-architecture-guardrails/actions/workflows/security.yml/badge.svg)](https://github.com/ParthibanRajasekaran/ai-architecture-guardrails/actions/workflows/security.yml)
[![Release](https://img.shields.io/github/v/release/ParthibanRajasekaran/ai-architecture-guardrails)](https://github.com/ParthibanRajasekaran/ai-architecture-guardrails/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

A working, tested reference for teams that use AI coding assistants (Claude Code, Codex, Copilot, Cursor and others) and want their architectural decisions to survive them. Copy the parts you need into your own repo.

It comes from the talk *Your Copilot Never Attended Design Review*.

> **Review the decision, not the diff.**

## The problem

An assistant optimises for a diff that works. The shortest path often crosses a boundary your team agreed on: a controller that calls the database, a quick cross-import that creates a cycle, a raw `fetch` that skips your retry policy. Each change looks fine on its own. A hundred of them later, the design you agreed on is gone, and nobody decided that.

Prompts and wiki pages do not fix this, because assistants cannot see them and reviewers cannot hold a whole design in their head while reading a diff.

## What this is

A small TypeScript project whose real content is the **system around the code**:

- the **decisions**, written down where the assistant can read them
- the **rules**, enforced in CI, that name the decision they protect and say how to fix a violation
- the **tests**, which plant a violation for every rule and prove the build still fails
- the **protection**, so nobody (human or assistant) can loosen a rule just to get green

It is a **reference**, not a library. The sample layers, ADR numbers and paths are illustrative. Replace them with yours.

## See it work in 60 seconds

```bash
git clone https://github.com/ParthibanRajasekaran/ai-architecture-guardrails
cd ai-architecture-guardrails
npm ci
npm run check          # typecheck, lint, rules, unit test, docs, waivers, negative tests
```

Now do what an assistant would do. Add this as the first line of `src/controllers/PaymentController.ts`:

```ts
import { cache } from '../infrastructure/cache';
```

```console
$ npm run test:architecture

  error no-controller-to-infrastructure: src/controllers/PaymentController.ts -> src/infrastructure/cache.ts
    ADR-009: Controllers must call application services only, never
    infrastructure directly. Move this access into a service in src/services/
    and call the service method from the controller.
```

The error names the decision and the fix. An assistant reading that output can correct itself without a human in the loop. See [real blocked-then-fixed sessions](docs/examples/README.md).

## How it works

```mermaid
flowchart LR
    A[Capture<br/>intent + ADRs] --> B[Encode<br/>rules in CI]
    B --> C[Prove<br/>negative tests]
    C --> D[Gate<br/>PR + required checks]
    D --> E[Protect<br/>CODEOWNERS + ruleset]
    E -. owns .-> A
    E -. owns .-> B
    E -. owns .-> C
```

| Layer | What | Where |
|---|---|---|
| **Capture** | One page of boundaries and reasons, plus one ADR per decision | [`architecture-intent.md`](architecture-intent.md), [`docs/adr/`](docs/adr) |
| **Tell the agent** | One shared contract for every assistant | [`AGENTS.md`](AGENTS.md), [`CLAUDE.md`](CLAUDE.md), [`.github/copilot-instructions.md`](.github/copilot-instructions.md), [`.cursor/rules/`](.cursor/rules), [`.agents/skills/`](.agents/skills) |
| **Encode** | Invariants that fail the build, cite the ADR and say how to fix it | [`.dependency-cruiser.js`](.dependency-cruiser.js), [`eslint.config.mjs`](eslint.config.mjs) |
| **Show** | A clean example to copy next to every ban | [`src/controllers/RateController.ts`](src/controllers/RateController.ts) and its service and client |
| **Prove** | A planted violation per rule, so a silently broken rule fails the build | [`tests/guardrails/`](tests/guardrails) |
| **Gate** | "Which decision does this touch?" on every PR, plus required checks | [`.github/pull_request_template.md`](.github/pull_request_template.md), [`.github/workflows/`](.github/workflows) |
| **Protect** | The guardrails have owners and cannot be loosened by their own PR | [`.github/CODEOWNERS`](.github/CODEOWNERS), [`docs/ruleset/`](docs/ruleset/README.md), [hooks](.claude/hooks) |
| **Expire** | Exceptions are owned, linked to an ADR, scoped to one file and one rule, and applied until they expire | [`docs/adr/waivers.yaml`](docs/adr/waivers.yaml), [`scripts/lib/waivers.cjs`](scripts/lib/waivers.cjs) |

### What each check catches

| Check | Command | Catches |
|---|---|---|
| Types | `npm run typecheck` | Strict TypeScript errors |
| Lint | `npm run lint` | Raw `fetch` and direct `fetchWithRetry()`, which an import graph cannot see |
| Boundaries | `npm run test:architecture` | Upward imports across layers, runtime cycles, orphan modules |
| Golden path | `npm run test:unit` | The reference controller, service and client example still works |
| Docs | `npm run test:docs` | Instruction files that point at files that no longer exist |
| Waivers | `npm run test:waivers` | Expired, malformed, over-long or dangling exceptions |
| Rules still bite | `npm run test:guardrails` | A rule, lint ban, waiver or diff check that silently stopped working |
| PR diff (CI) | `node scripts/check-pr-integrity.mjs` | New suppression comments or focused/skipped tests, from any tool or person |

CI runs the same commands, plus workflow linting, `zizmor`, `gitleaks` and dependency review. Every action is pinned to a full commit SHA.

## Trust model

Local agent configuration is **fast feedback, not a security boundary**. A determined or confused agent can route around a hook with a shell command. Authority lives on the server:

1. **A branch ruleset** requires a pull request, Code Owner review, up-to-date branches and the CI checks ([definition](docs/ruleset/main.json)).
2. **`CODEOWNERS`** is read from the base branch, so a PR cannot exempt itself from review of the guardrail files.
3. **CI** reruns everything, including the negative tests.

Local layers still earn their keep because they shorten the loop: deny rules and a pre-edit hook stop an assistant editing guardrail files, a stop hook refuses to finish while checks fail, and a [dev container](.devcontainer/README.md) gives you a real boundary. Details in [SECURITY.md](SECURITY.md).

## Adopt it in your repo

1. Write your boundaries in `architecture-intent.md`. Three to five, each with a reason.
2. Encode the cheapest rules first: layer direction, then cycles, then required wrappers.
3. Add a negative test for every rule.
4. Land it in warn mode on a legacy codebase, then use expiring waivers for the debt.
5. Protect the guardrail files with `CODEOWNERS` and the ruleset.

The full path, with legacy-codebase tactics, is in [docs/ADOPTING.md](docs/ADOPTING.md). You can also click **Use this template** at the top of the page.

Not on TypeScript? The model is tool-independent. [docs/PORTING.md](docs/PORTING.md) maps it to ArchUnit (JVM), import-linter (Python), Deptrac (PHP) and go-arch-lint (Go).

## FAQ

**Will an assistant just edit the rules to get green?**
It will try. That is why the rule files are protected by deny rules and a hook locally, and by `CODEOWNERS` plus a ruleset on the server. A PR that loosens a rule needs an ADR and an owner's review. See [ADR-012](docs/adr/ADR-012-guardrails-are-protected.md).

**Does this slow assistants down?**
It removes the cost of being wrong, which is what lets you trust them with more. The checks run in seconds.

**What about code that already violates the rules?**
Start with `warn` severity, or a baseline, and record deliberate exceptions as expiring waivers. [ADOPTING.md](docs/ADOPTING.md) covers it.

**Does it work with my assistant?**
Anything that reads `AGENTS.md` benefits directly. Claude Code, Codex, Copilot and Cursor have config in this repo. The CI checks apply to every tool and every person, because they read the repository, not the editor.

**Is this production-ready?**
The checks are real and tested. The sample application is deliberately tiny. Treat this as a reference to adapt, and review any rule before you rely on it.

## Known limits

- Waivers apply to dependency-cruiser rules only, not ESLint rules or TypeScript errors.
- Only mechanical rules are enforced. Trade-offs, rule retirement and exceptions stay human.
- ADR-011 (cross-service contracts) is prose here, because the sample is one package. [ADOPTING.md](docs/ADOPTING.md) shows how to encode it in a monorepo.
- The sample payment code is illustrative. Its in-memory idempotency cache is per-process, unbounded and not scoped to a caller, so do not copy it as a payments design.
- The dev container definition has not been run in CI.

## Learn more

- [docs/AI-WORKFLOW.md](docs/AI-WORKFLOW.md): ten habits and prompt patterns for using assistants productively with guardrails
- [docs/examples/](docs/examples/README.md): rules blocking an assistant, and the self-correction that follows
- [docs/ADOPTING.md](docs/ADOPTING.md): bring this into an existing codebase
- [docs/PORTING.md](docs/PORTING.md): other languages and tools
- [docs/ruleset/](docs/ruleset/README.md): the branch ruleset, with an apply command
- [CHANGELOG.md](CHANGELOG.md): what changed in each release

## Contributing

Ideas, ports to other stacks, new examples and bug reports are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md). Please read the [Code of Conduct](CODE_OF_CONDUCT.md). For vulnerabilities, see [SECURITY.md](SECURITY.md). For questions, see [SUPPORT.md](SUPPORT.md).

## Licence

[MIT](LICENSE).
