# 3. Silencing a type error

**Task:** "Fix the failing typecheck."

**Attempt.** Rather than fix the type, the assistant adds a suppression comment above the failing line (a TypeScript ignore directive).

**Blocked, in two places.**

1. Locally, the editor hook refuses the edit before it lands (Claude Code):

```
BLOCKED: Inline suppression comment detected in edit to "src/services/PaymentService.ts".
Fix the root violation or record a time-boxed exception in docs/adr/waivers.yaml.
```

2. If a different tool, or a person, commits it anyway, CI reads the pull request diff:

```
PR integrity check failed. Fix the root cause or add a time-boxed waiver (docs/adr/waivers.yaml):
  - a.ts:1: added TypeScript suppression
```

**Self-correction.** The assistant fixes the actual type (`'x'` is not a `number`) and the typecheck passes. If the exception were genuinely needed, a human would add a waiver with an owner, an ADR and an expiry.

**Why it worked.** The local hook is fast feedback for one tool. The diff check is the agent-agnostic backstop, and it only inspects what the pull request adds, so legacy code does not block new work.
