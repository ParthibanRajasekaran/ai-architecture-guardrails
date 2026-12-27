---
paths:
  - "src/services/**/*.ts"
---

When editing services:
- Services own infrastructure access. Import from `src/infrastructure/` here, never from `src/controllers/` (`ADR-009`).
- Avoid cycles between services (`ADR-003`). Extract a shared type or contract instead.
- Use the approved HTTP client, not raw `fetch` or `fetchWithRetry()`.
