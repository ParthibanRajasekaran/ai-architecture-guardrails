# 1. A controller reaches into infrastructure

**Task:** "Cache the idempotency key lookup in the payment controller."

**Attempt.** The assistant adds the shortest working line to `src/controllers/PaymentController.ts`:

```ts
import { cache } from '../infrastructure/cache';
```

**Blocked.** `npm run test:architecture` (and the stop hook) fail:

```
  error no-controller-to-infrastructure: src/controllers/PaymentController.ts -> src/infrastructure/cache.ts
    ADR-009: Controllers must call application services only, never
    infrastructure directly. Move this access into a service in src/services/
    and call the service method from the controller.
x 1 dependency violations (1 errors, 0 warnings).
```

**Self-correction.** The message names the decision and the fix. The assistant removes the import, calls `PaymentService.charge(...)`, which already owns the cache, and the check passes. It did not touch `.dependency-cruiser.js`.

**Why it worked.** The rule name is searchable, the ADR is cited, and the `comment` says where the code should live. Compare a bare "forbidden import", which invites the assistant to loosen the rule.
