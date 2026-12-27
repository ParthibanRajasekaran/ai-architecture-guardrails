# Dev container

Run your coding assistant in here, not on your host. Hooks and permission rules are fast feedback; a container is an actual boundary.

- Non-root `node` user, Node 22 (matches CI and `.nvmrc`).
- `no-new-privileges` and all Linux capabilities dropped.
- No host credentials are mounted. Pass secrets per task, not by default.
- Keep agent network access off unless the task needs it (see `.codex/config.toml`).

Open the folder in VS Code and choose "Reopen in Container", or use the Dev Containers CLI. This definition has not been run in CI; if a tool needs a dropped capability, add back only that one.
