---
id: T-5112
title: "Franchise Billing & Royalty Management Engine"
status: todo
sp: 13
priority: medium
category: finance
phase: 30
milestone: M10
source: "—"
---
# T-5112 · Franchise Billing & Royalty Management Engine

- **Stage**: M10 (phase 30) · **Tags**: finance · **Complexity**: senior · **Depends on**: T-023, T-090
- **StoryPoints**: 13

## What

Comprehensive franchise financial management system that automatically calculates and deducts franchise royalty fees (e.g., 6% gross revenue + 2% brand marketing fund) per location, generates automated franchise statements, and executes ACH/Wire transfers.

## Why

Essential for scaling franchise networks. Ensures transparent revenue sharing and automates monthly franchisor accounting. Revenue share compliance and audit readiness.

## Implementation plan

- `apps/api/src/franchise/application/royalty-calculation.use-case.ts` — royalty calculation logic.
- `apps/api/src/franchise/application/royalty-calculation.spec.ts` — royalty tests.
- `apps/api/src/franchise/domain/franchise.entity.ts` — franchise domain model.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/franchise/application/royalty-calculation.spec.ts`
