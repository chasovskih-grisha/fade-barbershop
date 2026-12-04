# T-4446 · Add в календар (ICS / Google)

- **Stage**: M3 (phase 7) · **Tags**: backend, meta · **Complexity**: middle · **Depends on**: T-032, T-041, T-4408
- **StoryPoints**: 5

## What

Кнопка «Add в календар» на картці запису (web/кабінет): ICS-файл (V event з локацією T-021 і часом у зоні локації), посилання Google Calendar / Apple / Outlook. Подія про створення запису (T-041) генерує посилання; скасування запису → оновлення в доданих календарях (повторна дія).



## Implementation plan

- `apps/api/src/shop/application/add-variant.ts` — ICS-посилання генерується (UTC→local зона локації); клік — у системний календар.
- `apps/api/src/scheduling/application/admin-calendar.ts` — Скасування/перенос оновлює подію (ICS + Google URL у посиланні).
- `apps/api/src/scheduling/infrastructure/calendar-ics.ts` — Тест часових зон (DST).
- `apps/api/src/scheduling/application/admin-calendar.reference.spec.ts` — Proves: ICS-посилання генерується (UTC→local зона локації); клік — у системний календар.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/scheduling/application/admin-calendar.reference.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/scheduling/application/admin-calendar.reference.spec.ts` exit 0

## Why

На IM-момент «підтверджено» клієнт перенесе в свій календар вручну або забуде; ICS знімає this friction і доводить нагадуванням (попередження T-080 дублюється).

## Sources

- booking-flow.md; client-screens.md (кабінет); T-032 (кабінет web); T-041

## Done

- [ ] ICS-посилання генерується (UTC→local зона локації); клік — у системний календар
- [ ] Скасування/перенос оновлює подію (ICS + Google URL у посиланні)
- [ ] Тест часових зон (DST)

## Status

**Split** (2026-11-26): робота поділена на два слайси, які гейт може вести окремими місцями — T-4446a (API: власний ICS-фід візиту) і T-4446b (веб: посилання на картці візиту). Backend-частина (`GET /calendar/export.ics`) існувала в дереві, але не була зареєстрована і віддавала плаваючий час без `Z` (неправильний момент), тож слайс a виправляє це й додає маршрут під сесію клієнта.

## Risks

- [ ] **Спам подій**: повторний клік не створює дубль (id-подія в ICS)
