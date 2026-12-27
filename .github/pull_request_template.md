### Which decision does this change touch?
<!-- Link the relevant ADR (e.g. docs/adr/ADR-009-controllers-use-services.md) or write "None - preserves existing boundaries". -->
- Decision / ADR:

### Guardrail checklist
- [ ] `npm run check` passed locally (without `--no-verify` or `HUSKY=0`)
- [ ] No new inline suppressions (`eslint-disable`, `@ts-ignore`, `@ts-expect-error`, ignore comments)
- [ ] If any boundary or guardrail config changed (`.dependency-cruiser.js`, `tsconfig.json`, `eslint.config.mjs`, `.github/workflows/*`, `AGENTS.md`), an ADR is linked and `architecture-intent.md` is updated
- [ ] Any temporary exception is recorded in `docs/adr/waivers.yaml` with an owner and hard expiry date
