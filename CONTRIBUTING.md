# Contributing

Thank you for helping make this a better reference. The goal is a repository that teams can read, trust, copy and adapt, so clarity and correctness matter more than volume.

By taking part you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md). For security issues, use [SECURITY.md](SECURITY.md) and not a public issue.

## Ways to help

- **Port the model to another stack.** Improve [docs/PORTING.md](docs/PORTING.md), or add a worked example for ArchUnit, import-linter, Deptrac, go-arch-lint or another tool.
- **Add a real example** of a rule blocking an assistant and the fix that follows, in [docs/examples/](docs/examples/README.md).
- **Propose a decision or a rule.** Open an "Architecture decision proposal" issue first.
- **Fix a bug or a stale doc.** If a command in the docs does not work, that is a bug.
- **Report a gap.** If you adopted this and got stuck, tell us where. That is the most useful feedback.

## Quick start

You need Node 22 or newer (`.nvmrc` pins it).

```bash
git clone https://github.com/ParthibanRajasekaran/ai-architecture-guardrails
cd ai-architecture-guardrails
npm ci
npm run check
```

`npm run check` must pass before you open a pull request. It runs the typecheck, lint, architecture rules, the unit test, the docs link check, the waiver check and the negative tests.

## Repository map

| Path | Purpose |
|---|---|
| `src/` | A small layered sample (controllers, services, infrastructure) and a golden path |
| `.dependency-cruiser.js`, `eslint.config.mjs` | The rules |
| `tests/guardrails/` | Negative tests, one probe per rule |
| `tests/unit/` | Golden-path unit test |
| `scripts/` | Waiver loader and checks, PR diff check, docs link check |
| `docs/adr/` | Decisions, the template and the waiver register |
| `docs/` | Guides: adopting, porting, AI workflow, examples, ruleset |
| `AGENTS.md` and friends | The shared contract and per-tool configuration for assistants |
| `.github/` | Workflows, CODEOWNERS, templates, Dependabot |

## Adding or changing a rule

A rule is only real if it is documented, enforced and proven. Do all four:

1. **Decide.** Add or update an ADR in `docs/adr/` (copy `docs/adr/template.md`). Say how it is enforced mechanically, or why it is prose only.
2. **Encode.** Add the rule to `.dependency-cruiser.js` or `eslint.config.mjs`. Give it a name, cite the ADR in its `comment`, and say how to fix a violation.
3. **Prove.** Add a probe for it in `tests/guardrails/verify-guardrails.mjs` that plants a violation and expects the rule name in the failure.
4. **Explain.** Update `architecture-intent.md`, and `AGENTS.md` if the hard rules change.

Do not weaken a rule to make a check pass. If a rule is wrong, change it through an ADR and explain why.

## Pull requests

1. Open an issue first for anything larger than a small fix, so we can agree on direction.
2. Branch from `main`. Keep one decision or one concern per pull request.
3. Run `npm run check`.
4. Fill in the pull request template, including **which decision your change touches**.
5. Expect review from a code owner. Changes to guardrail files need that review before merge.

CI must pass: `invariants`, `workflow-lint`, `zizmor`, `gitleaks` and `dependency-review`. If a check fails and you think the check is wrong, say so in the pull request instead of editing it to pass.

### Commit messages

Use conventional commits, `type(scope): description`, with the type one of `feat`, `fix`, `docs`, `test`, `refactor`, `ci`, `chore`. Write in the imperative, keep the subject short, and explain why in the body. One logical change per commit.

### What will not be merged

- Changes that loosen a guardrail without a linked ADR
- New inline suppressions (`eslint-disable`, `@ts-ignore` and similar) or focused or skipped tests
- Unpinned GitHub Actions (use a full commit SHA with a version comment)
- Docs that describe behavior the code does not have
- Unrelated reformatting or large drive-by changes

## Using AI assistants to contribute

Welcome, and this repository is built for it. You are responsible for what you submit: run the checks, read the diff, and make sure every claim in the docs is true. Point your assistant at [AGENTS.md](AGENTS.md) and [docs/AI-WORKFLOW.md](docs/AI-WORKFLOW.md).

## Questions

See [SUPPORT.md](SUPPORT.md).
