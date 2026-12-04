# T-3301 · Облік робочого часу

- **Stage**: M6 (phase 40) · **Tags**: backend, hr · **Complexity**: middle · **Depends on**: T-023, T-230
- **StoryPoints**: 18

## What
Тайм-трекінг: чек-ін/аут (QR/NFC/гео), зміни, перерви, відпустки/лікарняні, overtime, доступність (availability override), swap shifts, планування графіка на місяць, конфлікти, повідомлення.



## Implementation plan

- `apps/api/src/scheduling/domain/time-block.ts` — Тайм-трекінг: чек-ін/аут (QR/NFC/гео), зміни, перерви, відпустки/лікарняні, overtime, доступність (availability override), swap shifts, планування графіка на місяць, конфлікти, повідомлення.
- `apps/api/src/scheduling/domain/time-utils.ts` — Тайм-трекінг: чек-ін/аут (QR/NFC/гео), зміни, перерви, відпустки/лікарняні, overtime, доступність (availability override), swap shifts, планування графіка на місяць, конфлікти, повідомлення.
- `apps/api/src/scheduling/domain/attendance-management.ts` — Тайм-трекінг: чек-ін/аут (QR/NFC/гео), зміни, перерви, відпустки/лікарняні, overtime, доступність (availability override), swap shifts, планування графіка на місяць, конфлікти, повідомлення.
- `apps/api/src/scheduling/domain/time-block.spec.ts` — Proves: Тайм-трекінг: чек-ін/аут (QR/NFC/гео), зміни, перерви, відпустки/лікарняні, overtime, доступність (availability override), swap shifts, планування графіка….

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/scheduling/domain/time-block.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/scheduling/domain/time-block.spec.ts` exit 0

## Why
Точний розрахунок годин. Самобслуговування графіку. Конфлікт-вільне планування.

## Sources
- docs/time-attendance.md — фантом 2026-09-22: файл ніколи не існував; джерело приймається на старті задачі
- `barber-screens.md` §Schedule

## dependencies
> Слайси виділяються при старті задачі; окремі файли підзадач створюються тоді ж за потреби.
