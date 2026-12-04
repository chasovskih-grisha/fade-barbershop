# T-4101 · Reputation management

- **Stage**: M6 (phase 40) · **Tags**: backend, marketing, integration · **Complexity**: middle · **Depends on**: T-151, T-3100
- **StoryPoints**: 15

## What

Reputation: review monitoring (Google Maps, Facebook, Instagram, Otzovik), aggregation in admin, sentiment analysis, template auto-replies, negative escalation to admin, review widget on site (schema.org AggregateRating), post-visit review request (T-3101), competitor analysis, alerts on new negatives.



## Implementation plan

- `apps/api/src/reputation/domain/reputation.entity.ts` — Reputation: review monitoring (Google Maps, Facebook, Instagram, Otzovik), aggregation in admin, sentiment analysis, template auto-replies, negative escalation to admin, review widget on site (schema.org….
- `apps/api/src/reputation/infrastructure/reputation.module.ts` — Reputation: review monitoring (Google Maps, Facebook, Instagram, Otzovik), aggregation in admin, sentiment analysis, template auto-replies, negative escalation to admin, review widget on site (schema.org….
- `apps/api/src/reputation/infrastructure/reputation.controller.ts` — Reputation: review monitoring (Google Maps, Facebook, Instagram, Otzovik), aggregation in admin, sentiment analysis, template auto-replies, negative escalation to admin, review widget on site (schema.org….
- `apps/api/src/reputation/domain/review-response.spec.ts` — Proves: Reputation: review monitoring (Google Maps, Facebook, Instagram, Otzovik), aggregation in admin, sentiment analysis, template auto-replies, negative….

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/reputation/domain/review-response.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/reputation/domain/review-response.spec.ts` exit 0

## Why

Reviews = local SEO + trust. Fast response = loyalty. Widget boosts conversion.

## Sources

- docs/reputation-management.md — phantom 2026-09-22: file never existed; source accepted at task start
- Google Places API / Facebook Graph

## dependencies
> Slices are created upon task start; individual subtask files are created then if needed.
