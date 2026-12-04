# T-040c · Інваріант 2 крісел + конкурентність (3/8)

- **Stage**: M1 (phase 4) · **Tags**: backend, high-risk · **Complexity**: senior · **Depends on**: T-040b
- **StoryPoints**: 3

## What

Senior-ядро батьківської T-040: конфлікти між барберами (інваріант 2 крісел − тривалість послуги), транзакційні блокування, race-condition-Tests на подвійне бронювання, ідемпотентність повторних запитів.



## Implementation plan

- `scripts/benchmark-scheduling.ts` — Інваріант 2 крісел захищений на рівні DB/транзакції, не тільки валідатором.
- `scripts/benchmark-scheduling.test.ts` — Proves: Інваріант 2 крісел захищений на рівні DB/транзакції, не тільки валідатором.

Checks:
- `node --test scripts/benchmark-scheduling.test.ts`

## QA

- `node --test scripts/benchmark-scheduling.test.ts` exit 0

## Why

Без нього система бреше клієнту. Senior-рішення — не «написати валідатор», а вибрати механізм конкурентності (SELECT FOR UPDATE vs optimistic locking з retry) і захистити його тестами.

## Sources

- scheduling README (інваріант 2 крісел)
- `booking-flow-tests.md` (Scenario слота)

## Done

- [x] Інваріант 2 крісел захищений на рівні DB/транзакції, не тільки валідатором
- [x] Race-condition-Tests на подвійне бронювання зелені
- [x] Механізм конкурентності зафіксований і задокументований у README `scheduling`
- [x] Продуктивність: агрегат слотів < 200 мс для локації з 5 барберами

## Risks

- [x] **Вибір механізму конкурентності**: помилковий вибір ламає весь запис — рев'ю перед мерджем

## dependencies

- T-041 (флоу запису — перший споживач валідатора)

## Поточний зріз (2026-09-25)

Механізм — **serializable-транзакція Prisma** (`isolationLevel: 'Serializable'`) навколо читання зайнятості й вставки: читання активних крісел + перетинів → перевірка `hasChairCapacity` (sweep-line у домені) → перевірка конфлікту барбера → insert. Конфлікт ізоляції `P2034` мапиться в `BookingConflictError` → HTTP 409 «оновіть слоти і повторіть» — ретраїть клієнт, сервер не ретраїть автоматично. Зафіксовано в `apps/api/src/scheduling/README.md` (розділ «Конкурентність і інваріант крісел»).

Race-Tests зелені проти Postgres: (1) соло-букінг — два одночасні запити за останнє крісло, проходить рівно один (`scheduling/e2e/admin-bookings.e2e.spec.ts`); (2) партія — атомарність ніг: конфлікт будь-якої ноги відкочує `AppointmentParty` + обидві ноги, нічого не лишається в DB; parallel не проходить поріг активних крісел; два одночасні sequential-партії за останню крісло → 201 + 409 (`appointment-party/e2e/appointment-party-race.e2e.spec.ts`). Продуктивність: юніт-benchmark валідатора (`scripts/benchmark-scheduling.ts`, 500 графіків за одиниці мілісекунд) + слот-агрегат 5 барберів 10.2–84.8 мс на локальному Docker API (замір з T-040) — гейт < 200 мс тримається.
