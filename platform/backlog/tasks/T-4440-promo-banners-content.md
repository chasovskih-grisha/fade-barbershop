# T-4440 · Промо-банери через контент

- **Stage**: M2 (phase 5) · **Tags**: backend, content, campaigns · **Complexity**: middle · **Depends on**: T-030, T-031, T-152
- **StoryPoints**: 5

## What

Банерний блок через content (T-030/31): редакційні банери з CTL — дія, кнопка, видимість (сторінка/локація), показ для всіх або сегмента (сіди T-4424), A/B відображення (T-4489 пізніше), статистика показів/кліків. Окремо прив'язка до кампаній (T-152) депозиту/старту.



## Implementation plan

- `apps/api/src/discounts/domain/promo-code.ts` — Банер: набір полів, превью в адмінці, паблік-рендер.
- `apps/api/src/content/application/content.fakes.ts` — Метрики показів/кліків у банера (analytics read-модель).
- `apps/api/src/content/application/content-errors.ts` — Видимість по сторінці/локації/сегменту (без «всюди»).
- `apps/api/src/content/application/content.spec.ts` — Proves: Банер: набір полів, превью в адмінці, паблік-рендер.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/content/application/content.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/content/application/content.spec.ts` exit 0

## Why

«Зимова акція», «новий барбер», «перший візит −20%» — на вітрині потрібні змінні родники без нових релізів; контент — природний канал (не «Add кодом»).

## Sources

- content README; campaigns.md; web-screens.md; T-031/T-303

## Done

- [ ] Банер: набір полів, превью в адмінці, паблік-рендер
- [ ] Метрики показів/кліків у банера (analytics read-модель)
- [ ] Видимість по сторінці/локації/сегменту (без «всюди»)

## Risks

- [ ] **Шум поверх сегментів**: банер не закриває промо-потоки кабінету (T-4440); лінк через кампанії T-152 з правилами
