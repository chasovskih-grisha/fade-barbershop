---
id: T-5204
title: "Google Business Profile Performance Integration"
status: todo
sp: 5
priority: high
category: seo, backend, analytics
phase: 24
milestone: M5
source: "T-2600a (technical SEO), ADR (SEO pages), docs/seo.md"
---
# T-5204 · Google Business Profile Performance Integration

- **Stage**: M5 (phase 24) · **Tags**: seo, backend, analytics · **Complexity**: middle · **Depends on**: T-2600a
- **StoryPoints**: 5

## What

Pull Google Business Profile performance data (search queries that surfaced the listing, discovery vs direct requests, photo views, calls, website clicks, bookings-button clicks) for each location, correlate it with real bookings held by the platform, and show a single "discovery → booking" board in the admin.

## Why

GMB is the top discovery surface for a barbershop, yet shops cannot tell which queries or posts actually produce chair time. Correlating GMB impressions with real bookings answers the only question that matters ("is this marketing working?") and gives concrete next actions: which category, keywords and photos to repeat, which services to push on the listing.

## Sources

- T-2600a (technical SEO), M5 SEO pages
- Google Business Profile Performance API

## Done

- [ ] OAuth link per location to its GMB profile, token refresh handled server-side
- [ ] Daily ingestion of GMB performance metrics into the analytics store
- [ ] Booking attribution: GMB-sourced sessions correlated to completed bookings
- [ ] Admin board: impressions, discovery/direct split, clicks, derived bookings, cost per booking
- [ ] Degraded state when the API is unavailable or the profile is unverified

## Risks

- [ ] **API quota and policy**: Performance API is quota-limited and requires an approved project; document the fallback (manual CSV import)
- [ ] **Attribution noise**: GMB clicks land on the website, not a tracked booking; use UTM + session correlation and label estimates as estimates
- [ ] **Secrets**: the Google service account key must live in the secret store, never in the repo

## Implementation plan

- [ ] `apps/api/src/integrations/gmb/application/ingest-gmb-metrics.use-case.ts` — daily pull, upsert by (location, date, metric).
- [ ] `apps/api/src/integrations/gmb/infrastructure/gmb-client.ts` — OAuth + Performance API adapter with quota-aware retries.
- [ ] `apps/api/src/integrations/gmb/application/ingest-gmb-metrics.spec.ts` — tests: idempotent upsert, quota error handling, unverified location.
- [ ] `apps/admin/src/app/analytics/gmb/` — discovery-to-booking board.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/integrations/gmb/application/ingest-gmb-metrics.spec.ts`
- Manual: re-ingesting the same day does not duplicate metrics
