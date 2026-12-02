# T-4526a · Інфо-блоки послуги (4/8)

- **Stage**: M3 (phase 14) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-024, T-4419, T-4521
- **StoryPoints**: 4

## What
Шапка послуги: назва, slug, категорія (T-4412), бейдж статусу, CTA «Редагувати» (§3.2). Блок тривалостей: base/short/long (T-4419) з позначкою, яка використовується у флоу. Блок «Ціни по локаціях» — матриця §3.3 (таблиця локація × ціна/валюта, активність). Блок «Хто виконує» — список барберів з матриці T-4521 (або «усі» за дефолтом), переходи на T-4527.

## Why
Інформаційна половина сторінки: власник бачить як послуга налаштована по точках і хто її робить. Без неї статистика T-4526b не має сенсу. Винесена окремо, бо споживає T-4419/T-4521, які з'являються у ф4.

## Sources
- `docs/admin-screens.md` §3.2 (форма), §3.3 (матриця цін)
- `backlog/tasks/T-4521` (матриця), `T-4419` (тривалості)
- `docs/design-system.md` §Компоненти

## Done
- [ ] Шапка + тривалості + матриця цін + спеціалізація
- [ ] Дефолт `T-4521` «усі» коректно відображається
- [ ] Переходи на барбера; e2e; `pnpm docs:validate` зелений

## Implementation plan

Paths:
- apps/admin/src/app/services/ServiceDetail.tsx
- apps/admin/src/app/services/ServiceDetailBody.tsx
- apps/admin/src/app/services/ServiceDurations.tsx
- apps/admin/src/app/services/ServiceInfoCells.tsx
- apps/admin/src/app/services/ServicePerformersBlock.tsx
- apps/admin/src/app/services/ServicePriceMatrix.tsx
- apps/admin/src/app/services/[id]/page.tsx
- apps/admin/src/app/services/service-performers-api.ts
- apps/admin/src/app/services/use-service-detail.ts
- apps/admin/src/app/services/[id]/page.test.tsx

Checks:
- pnpm --filter @fade/admin exec jest --runTestsByPath "$PWD/apps/admin/src/app/services/[id]/page.test.tsx"

## QA

- `pnpm --filter @fade/admin exec jest --runTestsByPath "$PWD/apps/admin/src/app/services/[id]/page.test.tsx"` exit 0
