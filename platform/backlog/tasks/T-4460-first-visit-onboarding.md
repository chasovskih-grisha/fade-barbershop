# T-4460 · Онбординг першого візиту

- **Stage**: M4 (phase 8) · **Tags**: backend, client-app · **Complexity**: middle · **Depends on**: T-152, T-041, T-4413
- **StoryPoints**: 5

## What

Екран першого входу в клієнтських поверхнях: прибрати «порожність» — показати персональні пропозиції (перший візит −%, посилання на перукарню), підказати крок оформлення запису (знайомство з барбером, каталог), зафіксувати переваги (бажаний барбер). Видимість «перший раз» — за подією першого запису (T-041).



## Implementation plan

- `apps/api/src/crm/domain/visit.ts` — Онбординг «перший візит» в web/dодатку (без повторного показу).
- `apps/api/src/crm/domain/visit-reference.ts` — Пропозиція першого візиту з маркет-згоди.
- `apps/api/src/crm/domain/visit.repository.ts` — Метрика конверсії онбордингу в запис.
- `apps/api/src/crm/domain/visit-reference.spec.ts` — Proves: Онбординг «перший візит» в web/dодатку (без повторного показу).

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/crm/domain/visit-reference.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/crm/domain/visit-reference.spec.ts` exit 0

## Why

CLT-01: перший контакт з КЛІЄНТОМ вирішує утримання; empty-state «none записів» — найбільший відмовник.

## Sources

- client-screens.md; onboarding/DFC матеріали (AC-13B, DSC-*); T-152 (промо), T-041

## Done

- [ ] Онбординг «перший візит» в web/dодатку (без повторного показу)
- [ ] Пропозиція першого візиту з маркет-згоди (T-4217)
- [ ] Метрика конверсії онбордингу в запис

## Risks

- [ ] **Не «нав'язливий»**: показ 1 раз або закрити до кінця — не переупливати пропозиції
