---
id: T-5211
title: "Barber-Client Matching and Go-To Barber Memory"
status: todo
sp: 5
priority: medium
category: frontend, backend, ai
phase: 10
milestone: M1
source: "T-051/T-052 (AI fit), T-082, booking-flow.md"
---
# T-5211 · Barber-Client Matching and Go-To Barber Memory

- **Stage**: M1 (phase 10A) · **Tags**: frontend, backend, ai · **Complexity**: middle · **Depends on**: T-051
- **StoryPoints**: 5

## What

Remember each client's barber history and surface it: the last barber pre-selected, a "your barber" shortcut in the cabinet, and a re-book action that reuses the last approved service and barber. Where the AI fit track already suggests a barber, weight it by the client's own history and satisfaction rather than popularity alone.

## Why

Chemistry is the strongest retention factor in barbering and it is currently stored nowhere. A client who liked their barber has to rediscover them every visit, and a first-time client is matched on availability alone. Remembering the relationship is a small feature with a large retention effect, and it makes the AI fit track measurably better.

## Sources

- T-051/T-052 (AI barber fit), booking-flow.md (barber choice), T-082/T-084 (barber workspace)

## Done

- [ ] Last barber and last service stored per client from completed visits only
- [ ] Booking flow pre-selects the client's barber when available, with an explicit way to change
- [ ] Cabinet shows "your barber" with a one-tap rebook
- [ ] Match score incorporates own history and rating, not only aggregate popularity
- [ ] No history → behave exactly as the current flow (no fabricated preference)

## Risks

- [ ] **Lock-in feeling**: a pre-selected barber must be trivially changeable, and never silently override an explicit choice
- [ ] **Staff fairness**: history weighting can starve new barbers; keep a configurable exploration share
- [ ] **Data quality**: one-off visits should not create "your barber"; require at least two completed visits

## Implementation plan

- [ ] `apps/api/src/booking/domain/barber-affinity.ts` — affinity value object (visits, last visit, rating signal).
- [ ] `apps/api/src/booking/application/resolve-preferred-barber.use-case.ts` — resolve pre-selection and match weighting.
- [ ] `apps/api/src/booking/application/resolve-preferred-barber.spec.ts` — tests: two-visit threshold, explicit choice wins, exploration share honoured.
- [ ] `apps/web/src/app/(client)/cabinet/` — "your barber" card with rebook.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/booking/application/resolve-preferred-barber.spec.ts`
- Manual: a client with one visit sees no pre-selection
