# T-4520b · Доступність і слоти композиції (3/8)

- **Stage**: M1 (phase 4) · **Tags**: backend, high-risk · **Complexity**: senior · **Depends on**: T-040, T-4520a
- **StoryPoints**: 3

## What
Слот-генерація приймає композицію послуг: тривалість слота = **сума тривалостей позицій** (або макс, якщо паралельний режим — вирішується на цьому слайсі). Слот відсікається, якщо сумарна тривалість виходить за робочий день або за наявний проміжок. Інваріант 2 крісел (T-040c) не ламається і рахує час за сумарною тривалістю. Правило обрізання: композиція не «загортається» через обід/кінець дня — слот недоступний, якщо сума не вміщується в один безперервний проміжок.



## Implementation plan

- `apps/api/src/scheduling/domain/availability.ts` — Слот за сумарною тривалістю; обрізання по робочому дню/проміжках.
- `apps/api/src/booking/dto/public-availability.zod.ts` — Інваріант крісел валідований на композиціях; конкурентні Tests.
- `apps/api/src/scheduling/domain/composed-slot-span.ts` — Визначено правило sum vs max для паралельних режимів; pnpm docs:validate зелений.
- `apps/api/src/scheduling/domain/composed-slot-span.spec.ts` — Proves: Слот за сумарною тривалістю; обрізання по робочому дню/проміжках.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/scheduling/domain/composed-slot-span.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/scheduling/domain/composed-slot-span.spec.ts` exit 0

## Why
Без цього композиція дає невалідні слоти: сума 90 хв не вміщується в 45-хвилинний проміжок до наступного запису. Слот-математика мусить знати про суму ще до того, як клієнту покажуть час.

## Sources
- `apps/api/src/scheduling/README.md` (Availability, слоти, інваріанти)
- `docs/booking-flow.md` §Екран 3 (крок 15 хв, тривалість послуги)
- `backlog/tasks/T-040c` (інваріант крісел)

## Done
- [ ] Слот за сумарною тривалістю; обрізання по робочому дню/проміжках
- [ ] Інваріант крісел валідований на композиціях; конкурентні Tests
- [ ] Визначено правило sum vs max для паралельних режимів; `pnpm docs:validate` зелений
