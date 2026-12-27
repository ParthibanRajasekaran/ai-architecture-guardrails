# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/). For this repository, a breaking change is one that would make an adopter's copy of a rule, script or workflow stop working as documented.

## [Unreleased]

## [1.0.2] - 2026-12-27

### Changed
- Package version now matches the release tag

## [1.0.1] - 2026-12-27

Documentation and community files only. No rule, script or workflow changed.

### Added
- Community files: Code of Conduct, support guide, changelog, bug report and feature request forms

### Changed
- Rewrote the README, `CONTRIBUTING.md` and `SECURITY.md`

## [1.0.0] - 2026-12-27

First release as an adoptable reference.

### Added
- Layer-direction rules (controllers, services, infrastructure) and a no-cycles rule, each citing its ADR and saying how to fix a violation
- ESLint ban on raw `fetch` and `fetchWithRetry()`, with an approved HTTP client as the single exception
- Negative tests: a planted violation for every rule, the lint ban, waivers and the diff check
- Waivers that exempt one file from one rule until they expire, with validation of rule, path, owner, ADR and a 180 day cap
- `scripts/check-pr-integrity.mjs`: fails pull requests that add suppression comments or focused or skipped tests
- Golden path: controller, service, HTTP client and a unit test
- `scripts/check-docs-links.mjs`: instruction files must point at real files
- Shared agent contract (`AGENTS.md`), shared skills in `.agents/skills/`, and configuration for Claude Code, Codex, Copilot and Cursor
- Protection: `CODEOWNERS`, a branch ruleset definition, a pre-edit hook, a stop hook and a dev container
- CI: pinned actions, `actionlint`, `zizmor`, `gitleaks`, dependency review and Dependabot with a cooldown
- ADRs 003, 009, 011 and 012, an ADR template and an ADR proposal form
- Guides: adopting, porting to other stacks, AI workflow habits and blocked-then-fixed examples

### Changed
- `dependency-cruiser` 16 to 18. This requires Node `^22 || ^24 || >=26`

[Unreleased]: https://github.com/ParthibanRajasekaran/ai-architecture-guardrails/compare/v1.0.2...HEAD
[1.0.2]: https://github.com/ParthibanRajasekaran/ai-architecture-guardrails/compare/v1.0.1...v1.0.2
[1.0.1]: https://github.com/ParthibanRajasekaran/ai-architecture-guardrails/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/ParthibanRajasekaran/ai-architecture-guardrails/releases/tag/v1.0.0
