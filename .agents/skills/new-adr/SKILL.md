---
name: new-adr
description: Draft a new Architecture Decision Record from docs/adr/template.md. Use when a change introduces or alters an architectural boundary.
---

Draft a new ADR for the decision the user describes.

1. List `docs/adr/` and use the next free number.
2. Copy the structure of `docs/adr/template.md`. Set `status: proposed` and today's date.
3. Fill Context, Decision and Consequences. In Consequences, name the mechanical enforcement (a `.dependency-cruiser.js` rule, an ESLint rule or a CI check). If it is prose only, say why.
4. Do not edit any guardrail config. List the rule and the negative test that should follow, and wait for approval.
