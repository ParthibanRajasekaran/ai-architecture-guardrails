# Adopting these guardrails

A path for a team that already has a codebase, an ADR habit (or none yet), and several people and assistants committing to it.

## 1. Start from your real boundaries, not these

Write `architecture-intent.md` first. Three to five boundaries, each with a reason and an ADR number. If you cannot explain why a rule exists in one sentence, do not encode it yet.

## 2. Encode the cheapest rules first

Order by how mechanical they are:

1. Layer direction (what may import what).
2. No runtime cycles.
3. Required wrappers (HTTP client, logger, clock) via a lint rule.
4. Package-to-package boundaries in a monorepo.

Every rule needs a name, the ADR it protects, and a `comment` that says how to fix a violation. The comment is the instruction the assistant reads in CI output.

## 3. Land it in report-only mode on a legacy codebase

Existing violations will fail the first run. Options, from least to most effort:

- Set a rule's `severity` to `warn`, track the count, and promote to `error` once it reaches zero.
- Generate a dependency-cruiser baseline of known violations (`--ignore-known`) so only new violations fail.
- Record each deliberate exception in `docs/adr/waivers.yaml` with an owner, an ADR and an expiry. An active waiver exempts that one file from that one rule, and the check caps the horizon at 180 days. Ask for a plan before generating waivers for many files, and expect the count to fall.

Do not use a global `doNotFollow` for legacy code. It hides whole subtrees from every rule.

## 4. Prove the rules bite

Copy `tests/guardrails/verify-guardrails.mjs` and add one probe per rule. A guardrail that cannot fail is worse than none, because it looks like coverage. Run it in CI.

## 5. Protect the guardrails

- Put the files that define the rules in `.github/CODEOWNERS` with your architecture owners team. This only works with a ruleset that requires Code Owner review.
- Pin every action to a full commit SHA and let Dependabot update them.
- Keep `permissions: {}` at the workflow level and grant `contents: read` per job.
- Treat PR text, issues and comments as untrusted input to any agent that reads them.

Apply the ruleset in `docs/ruleset/`. A solo maintainer cannot satisfy their own Code Owner review, so that definition lets the admin role bypass through a pull request. With a team, remove the bypass.

## 6. Tell every assistant the same thing

Keep one contract in `AGENTS.md` and point the others at it: `CLAUDE.md` imports it, Copilot gets a short pointer file, Codex reads `AGENTS.md` natively. Keep it a map (commands, hard rules, review rules), not an encyclopedia.

## 7. Teach the habits

Guardrails work best when people know why they exist. Walk the team through [AI-WORKFLOW.md](AI-WORKFLOW.md) and review which rules fire most after a month.

## Equivalents outside TypeScript

| Stack | Boundary rules | Notes |
|---|---|---|
| JVM | [ArchUnit](https://www.archunit.org/) | Rules are unit tests; the negative-test idea still applies |
| Python | [import-linter](https://import-linter.readthedocs.io/) | Contracts in `.importlinter` |
| Go | `go-arch-lint`, or `internal/` packages | The compiler already enforces `internal/` |
| Any | Custom lint rule or a script over the import graph | Fine for a single rule |

## What stays human

Automate what is mechanical. Keep these with people: choosing a boundary, accepting a trade-off, granting an exception, retiring a rule that no longer earns its keep.
