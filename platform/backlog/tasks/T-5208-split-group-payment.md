---
id: T-5208
title: "Split Payment and Group Booking Settlement"
status: todo
sp: 8
priority: medium
category: billing, backend
phase: 8
milestone: M2
source: "T-4549 (payments extended: split), T-090, T-091"
---
# T-5208 · Split Payment and Group Booking Settlement

- **Stage**: M2 (phase 8) · **Tags**: billing, backend · **Complexity**: senior · **Depends on**: T-4549
- **StoryPoints**: 8

## What

Group bookings (groomsmen, family, friends' evening) where one organiser books several seats and the bill is settled across participants: per-person allocation of services and add-ons, up to five payers via separate links, mixed methods (card, cash on site, prepaid balance), and automatic tip split per barber.

## Why

Group visits are high-value but currently force a choice between one person paying for everything or several disconnected bookings. Because money is the friction, groups often shrink or move to a competitor that handles the split. Sorting settlement out also fixes tip distribution, which is the most common source of staff disputes.

## Sources

- T-4549 (payments extended: split, tip, multi-method), T-090 (agreed price), T-091 (deposit)
- PAY-ONS-01…05, PAY-001…004

## Done

- [ ] Group booking creates one visit with N participants, each with their own service and barber
- [ ] Bill split into shares (equal or per-service) and a payment link per payer
- [ ] Any mix of methods settles the same bill; the bill closes only when the sum matches within rounding rules
- [ ] Tips allocated per barber from each payer's tip
- [ ] Unpaid shares expire and the visit shows an explicit outstanding state

## Risks

- [ ] **Money correctness**: partial settlement is the highest-risk path in billing; every step must be idempotent and reconcilable from the ledger
- [ ] **Rounding**: equal splits rarely divide evenly; define the remainder rule and show it to the client
- [ ] **Failed payer**: one declined card must not block the others or double-charge the organiser

## Implementation plan

- [ ] `apps/api/src/payments/domain/split-bill.ts` — bill and share value objects with rounding and settled/unsettled invariants.
- [ ] `apps/api/src/payments/application/settle-share.use-case.ts` — idempotent share settlement against the ledger.
- [ ] `apps/api/src/payments/application/split-bill.spec.ts` — tests: rounding remainder, mixed methods, decline isolation, double-submit.
- [ ] `apps/web/src/app/(client)/pay/[shareId]/` — payer view with amount, method choice and receipt.
- [ ] `apps/admin/src/app/bookings/[id]/` — outstanding shares and manual close.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/payments/application/split-bill.spec.ts`
- Manual: three payers, one card declined — the other two settle and the bill stays open for exactly the missing share
