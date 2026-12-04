---
id: T-5202
title: "Smart Tip Suggestions at Checkout and Post-Visit"
status: todo
sp: 3
priority: high
category: billing, frontend
phase: 8
milestone: M2
source: "T-091, T-4549, PAY-* (billing)"
---
# T-5202 · Smart Tip Suggestions at Checkout and Post-Visit

- **Stage**: M2 (phase 8) · **Tags**: billing, frontend · **Complexity**: junior · **Depends on**: T-091
- **StoryPoints**: 3

## What

Contextual tip suggestions instead of a flat "add a tip?" prompt: percentage presets calibrated per service (cut+beard vs wash only), the client's own historical tip recalled, one-tap tipping from the receipt and from the post-visit SMS link, and a tip field the barber sees on the visit card.

## Why

Tips are a barber's main income and a shop's retention signal, yet most online payment flows either drop tipping entirely or show a single generic preset. Calibrated presets and one-tap tipping raise tip totals without pressuring anyone, and they connect naturally to the existing deposit/receipt flow (T-091) and the payments extension (T-4549).

## Sources

- T-091 (deposit flow, receipt), T-4549 (payments extended: tip)
- PAY-001…004

## Done

- [x] Tip presets computed from service mix and location policy (never hardcoded in the client)
- [x] Client's own last tip for this service offered first
- [ ] Tipping available on the receipt page and via the post-visit link (expiring, single-use)
- [ ] Tip recorded in the visit's payment record and shown to the barber
- [x] Tip never silently added: explicit client action required

## Risks

- [ ] **Pressure perception**: presets must be neutral; no dark-pattern preselected maximum
- [ ] **Money correctness**: partial/failed tips must not leave orphan charges; reuse idempotency keys from T-091
- [ ] **PII**: historical tip is personal; never expose it to another client's session

## Implementation plan

- [x] `apps/api/src/billing/domain/tip-suggestions.ts` — presets from the location policy, shifted by the service mix; the client's last tip goes first (tips live in `billing`, not a separate `payments` context).
- [x] `apps/api/src/billing/domain/tip-suggestions.spec.ts` — tests: policy presets, mix shift, ceiling, last tip first, empty bill.
- [ ] `apps/api/src/billing/application/record-tip.use-case.ts` — idempotent tip recording on an existing payment.
- [ ] `apps/web/src/app/(client)/receipt/[id]/` — receipt tipping UI with presets and custom amount; post-visit link (expiring, single-use).

Checks:
- `pnpm --filter @fade/api exec jest src/billing/domain/tip-suggestions.spec.ts`
