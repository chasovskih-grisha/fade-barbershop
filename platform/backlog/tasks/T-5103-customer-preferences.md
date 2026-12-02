---
id: T-5103
title: "Customer Preferences & Profile Management"
status: todo
sp: 5
priority: medium
category: frontend, backend
phase: 5
milestone: M2
source: "T-023 (staff assignments); T-171 (waitlist surfaces)"
---
# T-5103 · Customer Preferences & Profile Management

- **Stage**: M2 (phase 5) · **Tags**: frontend, backend · **Complexity**: middle · **Depends on**: T-023
- **StoryPoints**: 5

## What

Comprehensive client profile system storing hair type, preferred stylist, last service date, home care recommendations, and service history. Enables personalized "we miss you" outreach, targeted upsells, and appointment recommendations based on individual client data.

## Why

Personalization increases retention from 40% to 60%+. Clients receive relevant offers and feel valued, driving loyalty and lifetime value. Essential for data-driven client relationships.

## Sources

- T-023 (staff assignments)
- T-171 (waitlist surfaces)

## Done

- [ ] Hair type and texture stored per client
- [ ] Preferred stylist saved and used for recommendations
- [ ] Last service date tracked with visit notes
- [ ] Home care product recommendations per service
- [ ] Service history timeline with ratings and notes

## Risks

- [ ] **Data sensitivity**: PII storage requires GDPR/CCPA compliance
- [ ] **Privacy**: Clients must control what data is stored

## Implementation plan

- `apps/api/src/clients/domain/client-profile.entity.ts` — client profile aggregate root.
- `apps/api/src/clients/application/client-profile.use-case.ts` — profile creation and update.
- `apps/api/src/clients/application/client-profile.spec.ts` — profile CRUD tests.
- `apps/web/src/app/client/profile/` — client-facing profile editor.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/clients/application/client-profile.spec.ts`
