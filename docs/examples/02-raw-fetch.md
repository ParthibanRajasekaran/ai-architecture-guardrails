# 2. Raw fetch instead of the approved client

**Task:** "Load the latest exchange rate in a service."

**Attempt.** The assistant writes the obvious thing:

```ts
export const load = (u: string) => fetch(u);
```

**Blocked.** `npm run lint` fails:

```
src/services/ExchangeRateService.ts
  1:36  error  Unexpected use of 'fetch'. Do not call fetch directly. Call httpGetJson from
  src/infrastructure/httpClient.ts through a service (see architecture-intent.md).  no-restricted-globals
```

**Self-correction.** The message points at a file that exists. The assistant opens `src/infrastructure/httpClient.ts`, sees `httpGetJson` (timeout, retries, status check), and `src/services/ExchangeRateService.ts` as a worked example of calling it from a service. It copies that shape.

**Why it worked.** A ban alone makes an assistant invent a workaround. A ban plus a golden path to copy gives it somewhere to go. The unit test in `tests/unit/rate.test.ts` shows how to test the result without a network.
