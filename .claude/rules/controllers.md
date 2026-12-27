---
paths:
  - "src/controllers/**/*.ts"
---

When editing controllers:
- Call application services in `src/services/` only (`ADR-009`). Never import from `src/infrastructure/`.
- Do not call raw `fetch` or `fetchWithRetry()`; use the approved HTTP client.
- Keep controllers thin and verify with `npm run test:architecture`.
