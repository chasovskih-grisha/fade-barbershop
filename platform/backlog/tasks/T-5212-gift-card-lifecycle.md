---
id: T-5212
title: "Gift Card Lifecycle Automation (Balance, Expiry, Redemption)"
status: todo
sp: 5
priority: medium
category: billing, backend
phase: 20
milestone: M4
source: "T-211 (gift surfaces), T-4549 (gift card), CERT-*"
---
# T-5212 · Gift Card Lifecycle Automation (Balance, Expiry, Redemption)

- **Stage**: M4 (phase 20) · **Tags**: billing, backend · **Complexity**: middle · **Depends on**: T-211
- **StoryPoints**: 5

## What

Lifecycle automation on top of the existing gift card surfaces (T-211): partial redemption across several visits with a running balance, low-balance nudge to the recipient, expiry reminder before the date, automatic status transitions (active → partially redeemed → depleted → expired), and a finance-readable ledger per card.

## Why

Gift cards are sold but not managed: partial use is the norm, and a card whose balance nobody can see either gets abandoned (lost revenue with a liability attached) or argued about at the chair. Automation removes that friction, converts expiring balances into visits, and keeps the liability accounting honest.

## Sources

- T-211 (gift card surfaces), T-4549 (payments extended: gift card)
- CERT-* checklist items, billing README

## Done

- [ ] Balance tracked as a ledger, not a mutable field; every redemption is an append-only entry
- [ ] Partial redemption supported, with remaining balance shown to client and barber
- [ ] Low-balance and pre-expiry nudges sent to the recipient respecting preferences
- [ ] Status transitions automatic and auditable; expired cards cannot be redeemed
- [ ] Outstanding liability report per location

## Risks

- [ ] **Liability and law**: expiry of paid value may be restricted; make expiry policy configurable per location and default to no expiry
- [ ] **Fraud**: codes must be unguessable and redemption rate-limited; a duplicate redemption attempt must be refused, not reconciled later
- [ ] **Idempotency**: a retried redemption must never debit twice

## Implementation plan

- [ ] `apps/api/src/giftcards/domain/gift-card-ledger.ts` — ledger entries and balance derivation.
- [ ] `apps/api/src/giftcards/application/redeem-gift-card.use-case.ts` — idempotent redemption with partial amounts.
- [ ] `apps/api/src/giftcards/application/gift-card.spec.ts` — tests: partial redemption, duplicate refused, expired refused, balance derived from ledger.
- [ ] `apps/admin/src/app/finance/gift-cards/` — liability report and card history.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/giftcards/application/gift-card.spec.ts`
- Manual: a 500-card used twice for 200 shows 100 remaining, derived from the ledger
