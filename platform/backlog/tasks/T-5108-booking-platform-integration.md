---
id: T-5108
title: "Integration with Major Booking Platforms"
status: todo
sp: 5
priority: medium
category: frontend, backend
phase: 28
milestone: M5
source: "T-053 (quick booking)"
---
# T-5108 · Integration with Major Booking Platforms

- **Stage**: M5 (phase 28) · **Tags**: frontend, backend · **Complexity**: middle · **Depends on**: T-053
- **StoryPoints**: 5

## What

Bi-directional sync with Vagaro, Square Appointments, and StyleSeat. Enables listing on major platforms, expands reach, and eliminates duplicate data entry. Critical for shops already using these platforms or wanting to list on them.

## Why

Expands customer reach without additional marketing spend. Shops already using these platforms can sync data automatically, reducing admin overhead. Essential for multi-channel acquisition.

## Sources

- T-053 (quick booking)

## Done

- [ ] Vagaro API integration (availability sync, booking creation)
- [ ] Square Appointments sync (calendar, customer, service)
- [ ] StyleSeat integration (profile, availability, reviews)
- [ ] Conflict resolution for double-bookings
- [ ] Unified dashboard for all channels

## Risks

- [ ] **API limits**: Third-party APIs may have rate limits
- [ ] **Data consistency**: Sync conflicts must be handled gracefully

## Implementation plan

- `apps/api/src/integrations/application/platform-sync.use-case.ts` — platform sync orchestration.
- `apps/api/src/integrations/application/platform-sync.spec.ts` — sync tests.
- `apps/api/src/integrations/infrastructure/` — platform-specific adapters.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/integrations/application/platform-sync.spec.ts`
