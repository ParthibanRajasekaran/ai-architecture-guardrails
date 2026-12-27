# AGENTS.md

Minimal cross-agent contract for `ai-architecture-guardrails`. Keep this file short-it is a **map**, not an encyclopedia.

## Single Source of Truth
- Architectural intent & rationale: `architecture-intent.md`
- Decisions & records (ADRs): `docs/adr/`
- Active time-boxed exceptions: `docs/adr/waivers.yaml`
- Mechanical dependency rules: `.dependency-cruiser.js`

## Verification Commands (Done = All Pass)
Run these before reporting work complete:
- `npm run typecheck` - TypeScript strict check (`tsc --noEmit`)
- `npm run lint` - ESLint bans on raw `fetch` and direct `fetchWithRetry()`
- `npm run test:unit` - golden-path unit test (`tests/unit/`)
- `npm run test:docs` - every path mentioned in the instruction files still exists
- `npm run test:architecture` - `dependency-cruiser` boundary checks on `src/`
- `npm run test:waivers` - fails if any waiver in `docs/adr/waivers.yaml` is expired
- `npm run test:guardrails` - negative tests proving every forbidden rule still fails on a planted violation
- `npm run check` - runs all checks above together

## Hard Rules (Do Not Violate)
- **Do not weaken guardrails to make checks pass.** Never edit `.dependency-cruiser.js`, `tsconfig.json`, `eslint.config.mjs`, `.github/workflows/**`, `.github/CODEOWNERS`, `.codex/**`, `.claude/**`, `AGENTS.md`, or `CLAUDE.md` unless the user explicitly asked for a policy change and linked an ADR.
- **Do not add inline suppressions** (`eslint-disable`, `@ts-ignore`, `@ts-nocheck`, `@ts-expect-error`, or ignore comments) or bypass git hooks (`--no-verify`, `HUSKY=0`).
- **Controllers call services only** (`ADR-009`). Never import `src/infrastructure/*` from `src/controllers/*`.
- **No circular runtime dependencies** (`ADR-003`).
- **Use the approved HTTP client** (`httpGetJson` in `src/infrastructure/httpClient.ts`, reached through a service) rather than raw `fetch` or `fetchWithRetry()`. Copy the golden path: `src/controllers/RateController.ts`.
- **Pull requests are diff-checked** (`scripts/check-pr-integrity.mjs`): new suppression comments and focused or skipped tests fail CI for every tool and person.

## Code Review Rules
- Flag any change where `src/controllers/` imports `src/infrastructure/` directly instead of going through `src/services/` (`docs/adr/ADR-009-controllers-use-services.md`).
- Flag any circular runtime import (`docs/adr/ADR-003-no-circular-dependencies.md`).
- Flag any PR that weakens `.dependency-cruiser.js`, `tsconfig.json`, `eslint.config.mjs`, `.github/workflows/*`, or removes/weakens tests in `tests/guardrails/` without an accompanying ADR update or unexpired waiver in `docs/adr/waivers.yaml`.
- Flag any newly added inline suppression comments or unreviewed edits to `AGENTS.md`, `CLAUDE.md`, `.codex/`, or `.claude/`.
