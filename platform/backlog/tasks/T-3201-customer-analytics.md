# T-3201 · Аналітика клієнтів

- **Stage**: M6 (phase 40) · **Tags**: backend, analytics, high-risk · **Complexity**: senior · **Depends on**: T-060, T-110
- **StoryPoints**: 18

## What
LTV, retention-когорти (тиждень/місяць), прогноз відтоку (churn prediction за RFM), сегменти frequency/recency/monetary, клієнтський життєвий цикл, трекінг NPS, sentiment відгуків, детекція VIP.



## Implementation plan

- `apps/api/src/analytics/infrastructure/analytics.module.ts` — LTV, retention-когорти (тиждень/місяць), прогноз відтоку (churn prediction за RFM), сегменти frequency/recency/monetary, клієнтський життєвий цикл, трекінг NPS, sentiment відгуків, детекція VIP.
- `apps/api/src/scheduling/domain/barber-turnover-analytics.ts` — LTV, retention-когорти (тиждень/місяць), прогноз відтоку (churn prediction за RFM), сегменти frequency/recency/monetary, клієнтський життєвий цикл, трекінг NPS, sentiment відгуків, детекція VIP.
- `apps/api/src/analytics/application/forward-analytics-events.ts` — LTV, retention-когорти (тиждень/місяць), прогноз відтоку (churn prediction за RFM), сегменти frequency/recency/monetary, клієнтський життєвий цикл, трекінг NPS, sentiment відгуків, детекція VIP.
- `apps/api/src/analytics/infrastructure/amplitude-http.transport.spec.ts` — Proves: LTV, retention-когорти (тиждень/місяць), прогноз відтоку (churn prediction за RFM), сегменти frequency/recency/monetary, клієнтський життєвий цикл, трекінг….

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/analytics/infrastructure/amplitude-http.transport.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/analytics/infrastructure/amplitude-http.transport.spec.ts` exit 0

## Why
Розуміння клієнта = таргетинг і утримання. Когорти виявляють проблеми. Прогноз відтоку — проактивний win-back.

## Sources
- `analytics/README.md` §Customer
- docs/customer-analytics.md — фантом 2026-09-22: файл ніколи не існував; джерело приймається на старті задачі

## dependencies
> Слайси виділяються при старті задачі; окремі файли підзадач створюються тоді ж за потреби.
