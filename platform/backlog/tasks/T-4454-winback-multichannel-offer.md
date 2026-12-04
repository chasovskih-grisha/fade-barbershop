# T-4454 · Win-back багатоканальний оффер

- **Stage**: M4 (phase 8) · **Tags**: backend, campaigns, finance · **Complexity**: middle · **Depends on**: T-180, T-4431, T-4449
- **StoryPoints**: 5

## What

Після першого «загубленого» (не відвідав 60/90 днів) кампанія win-back (T-180) може шлювати оффер лише зі згоди: канали email/Viber/telegram/web-push (T-4431/T-4449), ліміти на 1 оффер на цикл, статус «у відповіді», дедуп між surface; фікс метрики конверсії оффера в запис.



## Implementation plan

- `apps/api/src/notifications/application/winback.use-case.ts` — Оффер створюється 1 раз/цикл; канали за згодою.
- `apps/api/src/scheduling/application/waitlist-offer.use-case.ts` — Ліміт на цикл і тайм-аут повтору; конверсія рахується.
- `apps/api/src/notifications/application/waitlist-offer-notifier.ts` — Дедуп між каналами (один клієнт — один доставлений).
- `apps/api/src/notifications/application/waitlist-offer-notifier.spec.ts` — Proves: Оффер створюється 1 раз/цикл; канали за згодою.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/notifications/application/waitlist-offer-notifier.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/notifications/application/waitlist-offer-notifier.spec.ts` exit 0

## Why

Win-back «з усіх каналів» — спам; контрольований оффер (1 раз, потрібна згода, ліміт) перетворює T-180 умову на керовану ланцюг.

## Sources

- campaigns.md; T-180 (win-back правила), T-4431/4449 (канали); OCE-параметри лояльності

## Done

- [ ] Оффер створюється 1 раз/цикл; канали за згодою (T-4217)
- [ ] Ліміт на цикл і тайм-аут повтору; конверсія рахується
- [ ] Дедуп між каналами (один клієнт — один доставлений)

## Risks

- [ ] **Спам-оффер**: згода mark-каналу (T-4217) обов'язкова + «відписатися» доступне в кожному каналі
