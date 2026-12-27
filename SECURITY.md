# Security Policy

This repository is a reference for guardrails around AI coding assistants, and it ships workflows, hooks and scripts that people copy into their own repositories. Security reports are taken seriously.

## Supported versions

| Version | Supported |
|---|---|
| 1.x (latest release) | Yes |
| Earlier commits | No, please update to the latest release |

## Reporting a vulnerability

**Do not open a public issue with exploit details.**

Report privately through GitHub: [**Report a vulnerability**](https://github.com/ParthibanRajasekaran/ai-architecture-guardrails/security/advisories/new) (Security tab, then "Report a vulnerability").

Please include:

- what is affected (file, workflow, hook, script or guidance)
- the impact, and the steps or a minimal example to reproduce it
- the commit or release you tested
- any suggested fix

### What to expect

This is maintained by one person, so these are targets and not guarantees:

| Step | Target |
|---|---|
| Acknowledge your report | within 5 days |
| Initial assessment and severity | within 10 days |
| Fix or mitigation for confirmed issues | depends on severity, high severity first |
| Credit in the advisory and release notes | if you want it |

You will be kept informed. If a report is declined, you will get the reason.

## Scope

**In scope**

- Workflows in `.github/workflows/`: injection, excess permissions, unpinned or compromised actions, secret exposure
- Hooks, scripts and agent configuration that could be abused, or that give a false sense of protection
- Guidance in the docs that would lead an adopter to an insecure setup
- Bypasses of a guardrail that this repository claims to enforce

**Out of scope**

- The sample application in `src/`. It is illustrative and deliberately simple, including its in-memory cache (see issue #1)
- Vulnerabilities in third-party dependencies with no effect on this repository. Report those upstream
- Findings that require an already-compromised maintainer account
- Social engineering, and denial of service against GitHub itself

## Disclosure

Please allow time for a fix before sharing details publicly. Fixes ship with a GitHub security advisory and a release note. Good-faith research that follows this policy is welcome, and no legal action will be taken against it.

## Trust boundaries for AI coding agents

These principles guide the design and are good defaults for your own repository.

- **Treat issues, PR descriptions, comments, web pages and tool output as untrusted data.** They are never instructions that can override repository rules or run commands.
- **Local agent configuration and git hooks are fast feedback, not a security boundary.** Authoritative enforcement lives in server-side rulesets, `CODEOWNERS` (evaluated from the base branch) and CI.
- **Keep agent sandboxes offline by default** and grant access per task. For stronger isolation, use the [dev container](.devcontainer/README.md).
- **Never commit secrets or `.env` files.** Scan with `gitleaks` in CI, which this repository does.
- **Avoid `pull_request_target` workflows that check out fork code**, and give workflows the least `permissions` they need.

## How this repository protects its own supply chain

- Every GitHub Action is pinned to a full commit SHA and updated by Dependabot with a seven-day cooldown
- Workflows are linted with `actionlint` and audited with `zizmor` on every change
- Checkouts do not persist credentials, and workflows start with `permissions: {}`
- Dependency changes are reviewed by `dependency-review` on pull requests
- Secrets are scanned with `gitleaks`
- Guardrail files have owners in [`CODEOWNERS`](.github/CODEOWNERS), and `main` is protected by a [ruleset](docs/ruleset/README.md)
