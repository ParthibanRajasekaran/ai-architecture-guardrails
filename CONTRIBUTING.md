# Contributing

Thanks for helping make this a better reference.

1. Run `npm install` and `npm run check`. Everything must pass.
2. Say which decision your change touches in the pull request. If it is a new boundary, open an "Architecture decision proposal" issue first.
3. Do not weaken guardrail files to get green. If a rule is wrong, change it with an ADR and say why.
4. Adding a rule? Add a negative probe for it in `tests/guardrails/verify-guardrails.mjs`.
5. Exceptions go in `docs/adr/waivers.yaml` with an owner, an ADR and an expiry.

Commit messages follow conventional commits (`type(scope): description`) and explain why, not just what.
