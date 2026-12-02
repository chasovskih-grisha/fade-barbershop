---
id: T-5207
title: "Weather-Informed Slot Availability and Demand Nudges"
status: todo
sp: 5
priority: medium
category: scheduling, backend
phase: 15
milestone: M3
source: "T-4811, T-5004 (pacing), slot-optimization docs"
---
# T-5207 · Weather-Informed Slot Availability and Demand Nudges

- **Stage**: M3 (phase 15) · **Tags**: scheduling, backend · **Complexity**: middle · **Depends on**: T-4811
- **StoryPoints**: 5

## What

Local forecast ingestion per location (rain, snow, heat) feeding scheduling decisions: widen walk-in capacity and surface "open now" slots on bad-weather days, and offer an opt-in nudge to at-risk-of-no-show clients («дощ — перенесемо?») without changing prices. Weather is treated as a signal for availability and messaging only, never as an automatic price change.

## Why

Barbershop demand is weather-sensitive (rain pushes bookings up, snow collapses them), and shops react a day late because nobody watches the forecast. This makes the calendar proactive: chairs get offered when demand is about to spike, and fragile appointments get rescheduled before the client simply does not show.

## Sources

- T-4811 (slot optimisation), T-5004 (peak-load pacing), docs/composed-service-slot-optimization.md
- Open-Meteo or equivalent forecast API

## Done

- [ ] Forecast stored per location/day with a recorded provider and fetch time
- [ ] Availability policy can widen walk-in capacity on adverse-weather days
- [ ] Opt-in weather nudge sent only to clients whose appointment is at risk, respecting T-5205 preferences
- [ ] Weather signal is advisory: no automatic price changes, no silent slot removal
- [ ] Degraded mode when the forecast provider fails (behave exactly as today)

## Risks

- [ ] **Provider dependence**: forecast APIs fail or change terms; cache, and treat missing data as "no signal"
- [ ] **Timing**: a stale forecast is worse than none; stamp data age and ignore anything older than 12 h
- [ ] **Precision**: city-level forecast may be wrong about local microclimate; keep nudges optional and low-volume

## Implementation plan

- [ ] `apps/api/src/scheduling/domain/weather-signal.ts` — signal value object with age and severity bucket.
- [ ] `apps/api/src/scheduling/infrastructure/forecast-client.ts` — provider adapter with caching and timeout.
- [ ] `apps/api/src/scheduling/application/apply-weather-signal.use-case.ts` — adjust availability policy, enqueue nudges.
- [ ] `apps/api/src/scheduling/application/apply-weather-signal.spec.ts` — tests: stale forecast ignored, provider failure is a no-op, nudges respect preferences.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/scheduling/application/apply-weather-signal.spec.ts`
- Manual: with the provider stubbed to fail, availability equals the no-weather baseline
