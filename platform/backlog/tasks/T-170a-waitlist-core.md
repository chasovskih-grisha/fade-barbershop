# T-170a · Waitlist Core (4/10)

- **Stage**: M4 (phase 17) · **Tags**: backend, high-risk · **Complexity**: middle · **Depends on**: T-042
- **StoryPoints**: 4

## What
Implement base queue: FIFO, soft-hold, offer cascade. Support statuses and events. Interface for admin panel.



## Implementation plan

- `apps/api/src/waitlist/waitlist.domain.ts` — FIFO queue works.
- `apps/api/src/waitlist/waitlist.service.ts` — Soft-hold and cascade implemented.
- `apps/api/src/waitlist/waitlist.controller.ts` — Events and statuses.
- `apps/api/src/waitlist/admin-waitlist-entry.service.spec.ts` — Proves: FIFO queue works.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/waitlist/admin-waitlist-entry.service.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/waitlist/admin-waitlist-entry.service.spec.ts` exit 0

## Why
Core waitlist logic before frontend and automation. Subscribers: loyalty, reviews, analytics.

## Sources
- WTL-001…008 (specification)
- ADR 0012 (waitlist)

## Done
- [ ] FIFO queue works
- [ ] Soft-hold and cascade implemented
- [ ] Events and statuses

## Dependencies
- T-171 (waitlist surfaces — client and admin; separate indexed task, not parent slices)
