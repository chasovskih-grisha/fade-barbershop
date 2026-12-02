---
id: T-5210
title: "Live Availability Sharing with Expiring Holds"
status: todo
sp: 5
priority: medium
category: scheduling, backend, frontend
phase: 15
milestone: M3
source: "T-4492 (realtime), T-4811, lived-slots requirement"
---
# T-5210 · Live Availability Sharing with Expiring Holds

- **Stage**: M3 (phase 15) · **Tags**: scheduling, backend, frontend · **Complexity**: middle · **Depends on**: T-4492
- **StoryPoints**: 5

## What

A public, shareable availability view («сьогодні вільно о 14:00, завтра до 15:00 дві години») built from live slot state, where a client can hold a slot for a short window (10–15 min) while deciding. Holds are explicit, expire automatically, and are visible to staff so a chair is never promised twice.

## Why

Most "is anything free today?" conversations happen over the phone and die there. Showing live availability converts that question into a booking, and a short expiring hold removes the fear of losing the slot mid-decision — the exact reason clients abandon the flow. It also gives the shop a truthful answer to give on a call.

## Sources

- T-4492 (realtime), T-4811 (slot optimisation), ADR 0009 (two-chair invariant)
- M3 «живі слоти» requirement

## Done

- [ ] Availability view reflects current slot state within seconds, without exposing personal bookings
- [ ] Hold created server-side with an explicit TTL and single owner token
- [ ] Hold expiry releases the slot and the UI says so instead of failing silently
- [ ] Staff calendar shows active holds distinctly from confirmed bookings
- [ ] Expired or stale hold can never be confirmed into a booking

## Risks

- [ ] **Double-booking**: holds plus confirmations are the classic race; rely on the T-5001 slot-lock invariant rather than a client-side check
- [ ] **Privacy**: never reveal who occupies a slot, only that it is taken
- [ ] **Abuse**: holds can be farmed to block a chair; cap holds per client and per IP

## Implementation plan

- [ ] `apps/api/src/scheduling/domain/slot-hold.ts` — hold value object with owner token, TTL and state.
- [ ] `apps/api/src/scheduling/application/hold-slot.use-case.ts` — create/release holds through the existing slot lock.
- [ ] `apps/api/src/scheduling/application/hold-slot.spec.ts` — tests: TTL expiry, double-hold refused, expired hold cannot confirm, cap enforced.
- [ ] `apps/web/src/app/book/` — availability strip with hold countdown.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/scheduling/application/hold-slot.spec.ts`
- Manual: two clients hold the same slot — exactly one succeeds
