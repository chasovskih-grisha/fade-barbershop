---
id: T-5106
title: "Inventory Tracking for Retail Products"
status: todo
sp: 5
priority: medium
category: frontend, backend
phase: 27
milestone: M5
source: "T-270m (shop admin inventory); T-3401 (inventory control)"
---
# T-5106 · Inventory Tracking for Retail Products

- **Stage**: M5 (phase 27) · **Tags**: frontend, backend · **Complexity**: middle · **Depends on**: T-270m
- **StoryPoints**: 5

## What

Inventory tracking system for retail products (shampoo, styling products, beard oils) and consumables (blades, towels, sanitizers). Includes stock level tracking, low-stock alerts, consumption rate forecasting, and automated supplier purchase order generation.

## Why

Many barbers sell retail products but have no inventory visibility. Prevents stockouts of high-margin items, controls shrink, and identifies top-selling products. Uncovers hidden revenue streams.

## Sources

- T-270m (shop admin inventory)
- T-3401 (inventory control)

## Done

- [ ] Stock level tracking per location with barcode scan
- [ ] Low-stock alerts via email/SMS
- [ ] Consumption rate forecasting from appointment volume
- [ ] Automated supplier PO generation
- [ ] Inventory analytics (turnover, margins)

## Risks

- [ ] **Complexity**: Barcode scanning requires camera integration
- [ ] **Data accuracy**: Manual stock adjustments may cause discrepancies

## Implementation plan

- `apps/api/src/shop/application/inventory-tracking.use-case.ts` — inventory management logic.
- `apps/api/src/shop/application/inventory-tracking.spec.ts` — inventory tests.
- `apps/api/src/shop/domain/inventory.entity.ts` — inventory domain model.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/shop/application/inventory-tracking.spec.ts`
