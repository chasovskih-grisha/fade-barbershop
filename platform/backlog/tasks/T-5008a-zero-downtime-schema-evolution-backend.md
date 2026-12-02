---
id: T-5008a
title: "Zero-Downtime Database Schema Evolution: Backend Expand-Contract"
status: todo
sp: 4
priority: high
category: backend
phase: 50
milestone: M10
source: "T-5008 slice (backend)"
adr: [0005, 0014]
screens: ["admin-screens.md"]
---

# T-5008a · Zero-Downtime Database Schema Evolution: Backend Expand-Contract

- **Stage**: M10 · **Tags**: backend · **Complexity**: senior · **Depends on**: T-5008
- **StoryPoints**: 4

## What

Expand-Contract migration pattern and TypeScript helpers/decorators for multi-phase schema migrations on heavily written tables (`appointments`, `payments`, `ledger_entries`), online index building (`CREATE INDEX CONCURRENTLY`), and rollback safety verification.

## Done

- [ ] Expand-Contract pattern implemented with TypeScript helpers for dual-write and backfill phases
- [ ] Online index building (`CREATE INDEX CONCURRENTLY`) enforced for all new indexes
- [ ] Unit and integration tests covering migration state transitions and rollback safety

## Implementation plan

- `apps/api/prisma/schema.prisma` — expand/contract phases expressed as additive columns and a later cleanup migration.
- `apps/api/src/shared/database` — read paths that tolerate both the old and the new column during the contract window.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/e2e/fresh-bootstrap.e2e.spec.ts`
