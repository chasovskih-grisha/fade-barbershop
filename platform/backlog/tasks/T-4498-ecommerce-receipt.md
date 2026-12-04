# T-4498 · Чек дистанційної торгівлі (магазин)

- **Stage**: M6 (phase 40) · **Tags**: backend, finance, legal · **Complexity**: middle · **Depends on**: T-275, T-092
- **StoryPoints**: 8

## What

Вимога дистанційної торгівлі (РРО) для замовлень магазину з оплатою онлайн: ідентифікація покупця-ФОП/юртик, фіскальний чек (провайдер РРО або статус-квитанція за Т-092) з підстановою в обліковій політиці, розділ «мої чеки» в кабінеті, журнал для бухгалтерії. Залежність і відкритого рішення щодо ФРКО без магазину — тут окремий магазинний контур.



## Implementation plan

- `apps/api/src/billing/domain/receipt-events.ts` — Фіскальний чек/статус-квитанція для замовлень; запис у журнал.
- `apps/api/src/notifications/application/visit-receipt-template.ts` — «Мої чеки» в кабінеті; повторна видача.
- `apps/api/src/billing/application/issue-fiscal-receipt.use-case.ts` — Тест: замовлення → чек → журнал підтверджений.
- `apps/api/src/notifications/application/visit-receipt-template.spec.ts` — Proves: Фіскальний чек/статус-квитанція для замовлень; запис у журнал.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/notifications/application/visit-receipt-template.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/notifications/application/visit-receipt-template.spec.ts` exit 0

## Why

Онлайн-продаж без правового чека — штраф і втрата довіри; частина магазинного обліку була неможлива без Т-4434/275.

## Sources

- online-shop.md; billing README; T-275, T-092, T-4404 (журнал); законодавство РРО (реф. у payroll.md)

## Done

- [ ] Фіскальний чек/статус-квитанція для замовлень; запис у журнал
- [ ] «Мої чеки» в кабінеті; повторна видача (T-4434)
- [ ] Тест: замовлення → чек → журнал підтверджений

## Risks

- [ ] **Закон мінливий**: режим «статус-квитанція» при без-ФОП обмеженнях — контрольна відмітка в конфіг облікової політики
