# Blocked, then self-corrected

Three short sessions showing the loop these guardrails create. The dialogue is illustrative. The tool output in each block is real, captured from this repo.

The pattern is always the same: the assistant takes the shortest path, a rule blocks it, the error says which decision it broke and what to do instead, and the assistant fixes the code rather than the rule.

1. [A controller reaches into infrastructure](01-controller-imports-infrastructure.md)
2. [Raw fetch instead of the approved client](02-raw-fetch.md)
3. [Silencing a type error](03-silencing-a-type-error.md)
