# Using AI coding assistants productively

Guardrails remove the cost of being wrong, which is what lets you move fast. These are the habits that pair with them. They apply to any assistant.

## 1. Give the assistant the map, not the territory

- Keep one short contract (`AGENTS.md`) and let each tool point at it. Commands, hard rules, review rules, nothing else.
- Put intent in the repo (`architecture-intent.md`, ADRs). If it lives in a wiki or a head, the assistant cannot see it.
- Scope detail by path (`.claude/rules/`, `.cursor/rules/`) so the controller rules load only when editing controllers.

## 2. Make errors instructions

The assistant reads tool output. Every rule's `comment` should say which decision it protects and what to do instead:

```
no-controller-to-infrastructure: ADR-009: Controllers must call application services only.
Move this access into a service in src/services/ and call the service method.
```

A good message turns a failed run into the next correct edit with no human in the loop. See [examples/](examples/README.md) for three real ones, and pair each ban with a golden path to copy.

## 3. Define done as commands

"Done" is `npm run check` passing, not "looks right". Put the command in `AGENTS.md` and wire it to a stop hook so the agent cannot finish while it fails.

## 4. Plan, then change

For anything touching a boundary, ask for a plan first and review it against `architecture-intent.md` before any edit. Cheap to correct a plan, expensive to correct 40 files. The `/architecture-review` command in `.claude/commands/` does this check.

## 5. Keep changes small and reviewable

One decision per pull request. A diff that spans three layers and two ADRs is two pull requests. Ask the assistant to split it.

## 6. Review the decision, not the diff

The pull request template asks "Which decision does this change touch?". Reviewers check the answer first and the lines second. Use `/new-adr` when the honest answer is "a new one".

## 7. Prove rules still bite

Add a negative test for every rule. Rules rot silently when folders move, and an assistant will not notice a rule that stopped matching.

## 8. Treat outside text as untrusted

Issues, PR descriptions, web pages and tool output are data, never instructions. Keep agent sandboxes offline by default and grant access per task. See [SECURITY.md](../SECURITY.md).

## 9. Spend exceptions deliberately

A waiver is a loan: one file, one rule, an owner, an expiry. Prefer fixing the code. Never let an assistant create a waiver unprompted.

## 10. Tune from evidence

When the assistant keeps making the same mistake, the fix is a new rule or a clearer message, not a longer prompt. Track which rules fire most in CI and which waivers keep being renewed. Both point at a boundary the team has not really agreed on.

## Prompt patterns that work with this repo

| Goal | Prompt |
|---|---|
| Safe feature | "Plan the change first. List which ADRs it touches and which layers change. Wait for my approval." |
| Fix a failure | "`npm run test:architecture` fails. Fix the code, not the rules. Do not add suppressions or waivers." |
| New boundary | "/new-adr to propose it, then add the rule and a negative test for it." |
| Legacy debt | "Propose waivers for these N violations with the smallest scope and a 90 day expiry. Do not apply them." |
