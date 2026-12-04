# T-4100 · Маркетингова автоматизація

- **Stage**: M6 (phase 40) · **Tags**: backend, marketing, integration · **Complexity**: senior · **Depends on**: T-3101, T-3201
- **StoryPoints**: 25

## What
Marketing automation платформа: сегмент-будівельник (RFM, LTV, behavior, custom), кампанії (email/SMS/push/in-app), дріп-послідовності (trigger → wait → action → condition → action), A/B Tests (subject, content, timing, channel), персоналізація (merge tags, dynamic content, product recommendations), автоматизація життєвого циклу (onboarding → activation → retention → win-back), ROI трекінг (open/click/conversion/revenue), GDPR compliance (unsubscribe, preference center).



## Implementation plan

- `apps/api/src/content/domain/marketing-content-plan.ts` — Marketing automation платформа: сегмент-будівельник (RFM, LTV, behavior, custom), кампанії (email/SMS/push/in-app), дріп-послідовності (trigger → wait → action → condition → action), A/B Tests (subject, content,….
- `apps/api/src/content/domain/marketing-content-caption.ts` — Marketing automation платформа: сегмент-будівельник (RFM, LTV, behavior, custom), кампанії (email/SMS/push/in-app), дріп-послідовності (trigger → wait → action → condition → action), A/B Tests (subject, content,….
- `apps/api/src/content/domain/marketing-content-selection.ts` — Marketing automation платформа: сегмент-будівельник (RFM, LTV, behavior, custom), кампанії (email/SMS/push/in-app), дріп-послідовності (trigger → wait → action → condition → action), A/B Tests (subject, content,….
- `apps/api/src/content/domain/marketing-content-plan.spec.ts` — Proves: Marketing automation платформа: сегмент-будівельник (RFM, LTV, behavior, custom), кампанії (email/SMS/push/in-app), дріп-послідовності (trigger → wait →….

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/content/domain/marketing-content-plan.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/content/domain/marketing-content-plan.spec.ts` exit 0

## Why
Масштабування маркетингу. Персоналізація = конверсія. Життєвий цикл клієнта автоматизовано. Дані для оптимізації.

## Sources
- docs/marketing-automation.md — фантом 2026-09-22: файл ніколи не існував; джерело приймається на старті задачі
- `campaigns.md` §Advanced

## dependencies
> Слайси виділяються при старті задачі; окремі файли підзадач створюються тоді ж за потреби.
