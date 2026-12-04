# T-4522 · Гнучкі слот-політики: крок, буфер, горизонт

- **Stage**: M1 (phase 4) · **Tags**: backend, catalog · **Complexity**: middle · **Depends on**: T-040, T-042, T-4507
- **StoryPoints**: 5

## What

Конфігуровані на рівні локації значення, які зараз захардкожені в слот-математиці: **крок сітки** (зараз 15 хв — дефолт), **буфер між записами** (зараз 0; потреба — наведення порядку/перерви барбера), **горизонт запису** (зараз 14 днів «за рішенням»), поріг «останньої хвилини» (за скільки хвилин слот закривається для запису). Сховище — на об'єкті локації (снепшот на слот при генерації, як політика депозиту в `PAY-ADM-09`). Адмін-поля з форм-примітивів T-4507 (number/Select), валідація діапазонів.



## Implementation plan

- `apps/api/src/scheduling/domain/ports.slot-policy.ts` — Поля локації: step, buffer, horizon, last-minute поріг (дефолти 15/0/14/60відн).
- `apps/api/src/scheduling/infrastructure/prisma-slot-policy.repository.ts` — Слот-генерація споживає політику зі снепшотом; буфер ріже наявні слоти.
- `apps/admin/src/app/locations/[id]/use-slot-policy.ts` — Адмін-UI без hex, валідація Slice; зміна → confirm-banner «для нових записів».
- `apps/api/src/scheduling/domain/deposit-policy-settings.spec.ts` — Proves: Поля локації: step, buffer, horizon, last-minute поріг (дефолти 15/0/14/60відн).

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/scheduling/domain/deposit-policy-settings.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/scheduling/domain/deposit-policy-settings.spec.ts` exit 0

## Why

Слот-генерація жорстко прописана: «крок 15 хв» і «горизонт 14 днів, за рішенням» (booking-flow §Екран 3). Це перешкоджає реальним операційним потребам: барберу потрібні 5–10 хв між записами (прибирання/перерва), локації хочуть свій крок, а горизонт буферазується репетами. Політика як дані, а не як код — основа гнучкості планування для різних точок мережі.

## Sources

- `apps/api/src/scheduling/README.md` (слоти, робочий день, проміжки)
- `docs/booking-flow.md` §Екран 3 (крок 15 хв, горизонт 14 днів)
- `docs/admin-screens.md` §5 (налаштування локації), §14.2 (снепшот-політика прикладом)
- `docs/design-system.md` §Компоненти (number/Select)

## Done

- [ ] Поля локації: step, buffer, horizon, last-minute поріг (дефолти 15/0/14/60відн)
- [ ] Слот-генерація споживає політику зі снепшотом; буфер ріже наявні слоти
- [ ] Адмін-UI без hex, валідація Slice; зміна → confirm-banner «для нових записів»
- [ ] Tests (буфер + горизонт); `pnpm docs:validate` зелений

## Risks

- [ ] Буфер скорочує пропускну здатність дня — калькулятор в адмінці показує оцінку
- [ ] Зміна політики серед дня — застосовується до ще не згенерованих слотів
