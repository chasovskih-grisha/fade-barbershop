# T-040b · «Будь-який барбер» агрегат (3/8)

- **Stage**: M1 (phase 4) · **Tags**: backend · **Complexity**: middle · **Depends on**: T-040a
- **StoryPoints**: 3

## What

Агрегат слотів по барберах локації: «Будь-який барбер» = об'єднання валідних слотів усіх активних барберів локації + підстановка конкретного барбера в момент бронювання (за T-041/T-053).



## Implementation plan

- `apps/api/src/scheduling/domain/any-barber-availability.ts` — Агрегат по барберах локації повертає коректні слоти.
- `apps/api/src/identity/domain/barber-photo.ts` — Підстановка конкретного барбера при бронюванні працює.
- `apps/api/src/booking/domain/barber-affinity.ts` — Юніт-Tests на перетини графіків барберів і «вільний у когось одного».
- `apps/api/src/scheduling/domain/appointment.aggregate.spec.ts` — Proves: Агрегат по барберах локації повертає коректні слоти.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/scheduling/domain/appointment.aggregate.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/scheduling/domain/appointment.aggregate.spec.ts` exit 0

## Why

Slice 2/3 батьківської T-040: без агрегата швидкий запис на «Будь-якого» неможливий — головний дефолт quick-booking.

## Sources

- scheduling README (`Availability`, `TimeSlot`)
- `booking-flow.md` екран 3

## Done

- [ ] Агрегат по барберах локації повертає коректні слоти
- [ ] Підстановка конкретного барбера при бронюванні працює
- [ ] Юніт-Tests на перетини графіків барберів і «вільний у когось одного»

## dependencies

- T-040c (інваріант 2 крісел + конкурентність)
