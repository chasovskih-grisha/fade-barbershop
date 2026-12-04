# T-4453 · Waitlist: пріоритети

- **Stage**: M4 (phase 8) · **Tags**: backend, crm · **Complexity**: middle · **Depends on**: T-170
- **StoryPoints**: 5

## What

Логіка вибору з waitlist (T-170): пріорити — конструктивні (постійний клієнт, діапазон часу, кількість невдалих), групи з правилом, книга-кеш; повідомлення пропозиції з тайм-аутом акцепту, при пропуску — наступний. Не ламає ручний запис оператора.



## Implementation plan

- `apps/api/src/scheduling/application/t-172-waitlist-priorities.use-case.ts` — Пріоритетна черга (постійність, діапазон) з тестами.
- `apps/api/src/waitlist/waitlist.domain.ts` — Пропозиція з тайм-аутом, при пропуску — наступний; акцепт веде до запису.
- `apps/api/src/waitlist/waitlist.service.ts` — Оператор може вручну втрутитися (лог причина).
- `apps/api/src/scheduling/application/waitlist-extended.spec.ts` — Proves: Пріоритетна черга (постійність, діапазон) з тестами.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/scheduling/application/waitlist-extended.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/scheduling/application/waitlist-extended.spec.ts` exit 0

## Why

Перший у черзі далеко не найкращий кандидат (мало чується); пріоритезація — рішення вибору слота, яке оператор ставить вручну — автоматизація швидша та чесніша.

## Sources

- WTL-* (AC); T-170 (waitlist); ADR 0012 (walk-in і черга); crm README

## Done

- [ ] Пріоритетна черга (постійність, діапазон) з тестами
- [ ] Пропозиція з тайм-аутом, при пропуску — наступний; акцепт веде до запису
- [ ] Оператор може вручну втрутитися (лог причина)

## Risks

- [ ] **Суперечка пріоритетів**: змінна «постійний» рахується на T-061 моделях (без дублю)
