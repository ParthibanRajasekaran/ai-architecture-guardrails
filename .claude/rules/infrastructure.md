---
paths:
  - "src/infrastructure/**/*.ts"
---

When editing infrastructure:
- Stay leaf-level. Do not import from `src/services/` or `src/controllers/` (`ADR-009`). Take data or callbacks as parameters instead.
- Avoid cycles (`ADR-003`).
