---
status: accepted
date: 2026-12-27
---

# ADR-011: Cross-service data flows through published contracts

## Context
Direct imports into another service's internals or shared backing store couple deployments and bypass the owning team's review.

## Decision
Cross-service data access must go through the owning service's published contract (API schema, typed client, or versioned event schema), never direct internal imports or database reads.

## Consequences
- Contract changes are explicitly reviewed by the owning team.
- Internal refactors remain safe to ship independently.
- Note: in multi-service/monorepo layouts, encode this boundary in `.dependency-cruiser.js` using regex group matching (`^packages/([^/]+)/` cannot import another package's internal paths).
