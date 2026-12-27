# Branch ruleset for `main`

`main.json` is the server-side half of the guardrails. Local hooks are advice; this is the gate.

It requires a pull request with **Code Owner review**, up-to-date branches, resolved review threads, and the `invariants`, `workflow-lint`, `zizmor`, `gitleaks` and `dependency-review` checks. It blocks force pushes and branch deletion.

## Apply

```bash
gh api -X POST repos/OWNER/REPO/rulesets --input docs/ruleset/main.json
```

To update an existing one, find its id with `gh api repos/OWNER/REPO/rulesets` and use `-X PUT repos/OWNER/REPO/rulesets/ID`.

## Solo maintainer

Nobody can approve their own pull request, so Code Owner review would block every merge. The definition lets the repository admin role bypass **through a pull request** (`bypass_mode: pull_request`). Checks still run and the merge is still a visible PR. With a team, delete `bypass_actors` and point `CODEOWNERS` at a team that is not just the author.

Adopters: replace the check names if you rename the jobs, and review `required_approving_review_count` for your team size.
