# Architecture intent (template)

Keep this under one page. If it is not in the repo, the assistant cannot see it.

## Boundaries
- Dependencies flow controllers -> services -> infrastructure, never upward. (ADR-009)
- No circular runtime dependencies. (ADR-003)
- Cross-service data goes through the published contract. (ADR-011, prose only here; see the ADR for how to enforce it in a monorepo)

## Why
- Infrastructure choices change; controllers should not.
- Cycles break initialisation order, testing and refactoring.
- Contract changes are reviewed by the owning team.

## Dependencies
- Make HTTP calls with `httpGetJson` in `src/infrastructure/httpClient.ts`, reached through a service. Do not call `fetchWithRetry()` or raw `fetch`. (enforced by ESLint)
- Copy the golden path: `src/controllers/RateController.ts` -> `src/services/ExchangeRateService.ts` -> `src/infrastructure/httpClient.ts`, tested in `tests/unit/rate.test.ts`.

## Exceptions
- Time-boxed, owned and linked to an ADR in `docs/adr/waivers.yaml`. They expire.

## Before opening a PR
- Which decision does this change touch? Link the ADR in the description.
