# T-4425 · Остання активність клієнта

- **Stage**: M2 (phase 5) · **Tags**: backend, crm · **Complexity**: junior · **Depends on**: T-061
- **StoryPoints**: 3

## What

Блок «Остання активність» у картці клієнта: last visit (T-061), last booking/cancel (T-041), last message (T-081), last no-show (T-160), джерело (web/mobile/телефон/walk-in) — із подій, не сканувальних запитів. Полегшує оператору догляд: «не був 60 днів — win-back вручну або мітка».



## Implementation plan

- `apps/api/src/crm/application/client-activity.query.ts` — «Остання активність» derived from the client activity provider, not from a stored column.
- `apps/api/src/crm/application/evaluate-churn.spec.ts` — Proves: Блок активності з 6 полями видається з картки клієнта.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/crm/application/evaluate-churn.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/crm/application/evaluate-churn.spec.ts` exit 0

## Why

Клієнт про розклад не питали 2 місяці — найшвидший кандидат кампании (T-180); без цього оператор відкриває запис+події окремо.

## Sources

- crm README; admin-screens.md (картка); T-061 (візити читаються)

## Done

- [ ] Блок активності з 6 полями видається з картки клієнта
- [ ] Оновлюється подією (не cron-пересчетом)
- [ ] Віджерд отримує причину останнього статусу (наприклад, «скасовано — зайнятий»)

## Risks

- [ ] **Ціна карти**: зчитування з read-моделі (T-061), не з join-ом на кожен перегляд

