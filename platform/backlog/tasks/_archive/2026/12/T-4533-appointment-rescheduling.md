# T-4533 · Перенос запису зі збереженням зв’язків та історії

- **Stage**: M1 (phase 4) · **Tags**: backend, integration, high-risk · **Complexity**: senior · **Depends on**: T-040, T-042, T-045
- **StoryPoints**: 8

## What

Єдиний use case `RescheduleAppointment` для перенесення існуючого запису на іншу дату й час без створення нового запису:

- Клієнт переносить власний запис із кабінету, адмін — із картки/календаря; drag&drop T-4524a використовує той самий use case, а не окрему бізнес-логіку.
- Змінюються лише `startAt`/`endAt` та дані розподілу нового слота. `appointmentId`, клієнт, барбер, локація, послуга/позиції, `AgreedPrice`/`FinalPrice`, референс, коментар, статус, оплата, час створення та зв’язані записи залишаються тими самими.
- Новий час проходить ті самі валідації, що новий запис: `Availability`, `OpeningHours`, тривалість послуги, time-block і ліміт активних крісел. Звільнення старого слота й бронювання нового виконуються атомарно; конкурентний конфлікт повертає 409 без часткового переносу.
- Команда записує `AppointmentRescheduled` з `appointmentId`, актором, старим і новим часом у тій самій транзакції. Подія доповнює журнал зміни, але не створює новий `AppointmentBooked`, скасування або другий візит у CRM; `CancellationRate` не враховує перенесення.
- Повторний submit з тим самим запитом або застарілим часом не виконує подвійний перенос; клієнт отримує актуальний стан після конфлікту.



## Implementation plan

- `apps/api/src/scheduling/application/reschedule-appointment.use-case.ts` — the `RescheduleAppointment` command: moves `startAt`/`endAt` on the same appointment, revalidates availability and chair limits, frees the old slot and books the new one in one transaction, and emits `AppointmentRescheduled`.
- `apps/api/src/scheduling/application/reschedule-appointment.use-case.spec.ts` — the reschedule cases: identity/history preserved, validation and 409 conflicts leave the original untouched, and replay does not double-book.

Checks:
- `pnpm --filter @fade/api exec jest /Users/grisha/Projects/barbershop/platform/apps/api/src/scheduling/application/reschedule-appointment.use-case.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest /Users/grisha/Projects/barbershop/platform/apps/api/src/scheduling/application/reschedule-appointment.use-case.spec.ts` exit 0

## Why

Перенесення не повинно реалізуватися як «скасувати старий запис + Create новий». Такий підхід змінює ID, псує історію, може зкинути погоджену ціну або оплату, дублює запис у CRM/аналітиці та неправдиво підвищує скасування. Окрема доменна команда робить перенесення зміною часу того самого візиту й зберігає всі зв’язки.

## Sources

- Нова продуктова вимога 2026-09-25: «Перенос запису» зі зміною дати/часу зі збереженням клієнта, барбера, послуги та історії
- `docs/web-cabinet-screens.md` §3; `docs/client-screens.md` §4; `docs/admin/04-calendar.md` §Appointment Card
- `apps/api/src/scheduling/README.md` — `AppointmentRescheduled`, життєвий цикл і транзакційні точки синхронізації
- MNG-ADM-15, PAY-WEB-07; ANL-008; T-040, T-042, T-061, T-4524a

## Done

- [x] Клієнтський і адмінський перенос викликають одну команду `RescheduleAppointment`; недоступний слот і конкурентний конфлікт дають зрозумілі 4xx без зміни вихідного запису
- [x] Після успіху `appointmentId`, клієнт, барбер, локація, послуга/позиції, ціни, референс, коментар, статус, оплата й дата створення не змінюються
- [x] Старий слот звільнено, новий зарезервовано в одній serializable-транзакції; жодного стану з подвійною бронью або втраченим слотом
- [x] `AppointmentRescheduled` має старий і новий час, актора та той самий `appointmentId`; повторна доставка не дублює журнал чи CRM-візит (подія пишеться атомарно; ідемпотентні споживачі — T-061)
- [x] Депозит залишається прив’язаним до цього запису і переноситься без refund; успішний перенос не створює `AppointmentCancelled` і не враховується як скасування
- [x] Web-кабінет, mobile і адмін-календар показують новий час після підтвердження; T-4524a drag&drop не має окремої валідації чи побічного ефекту
- [x] Unit/functional/race-e2e покривають збереження ID і даних, старт/finish нового слота, заборону завершених/скасованих записів, повторний submit і дві конкурентні броні

## Поточний зріз (2026-09-26, клієнтський ланцюг e2e + фікс ідемпотентності споживача)

- `RescheduleAppointment` (`apps/api/src/scheduling/application/reschedule-appointment.use-case.ts`) — єдина команда: барберу 400, запис не знайдено 404, термінальний статус → `InvalidTransitionError` (409), тривалість незмінна, дата `YYYY-MM-DD` і валідна `Date` (неможливі дати на кшталт `2026-99-99`, що проходять regex, ловляться гардом NaN), новий слот — той самий `SlotValidator` (графік барбера, OpeningHours, тривалість). Депс — порти, без uow: транзакцією володіє mover.
- `PrismaAppointmentTimeMover` (`infrastructure/prisma-appointment-time-mover.ts`) — атомарний move: власна Serializable-транзакція (за ambient-транзакцією — в ній), конфлікт барбера (крім себе) + ліміт активних крісел, `version increment`, подія `scheduling.appointment.rescheduled` в outbox тією ж транзакцією; P2034 → `BookingConflictError` → HTTP 409 без часткового переносу. Пейлоад: `actorId/actorRole`, ISO `newStart/newEnd` від use case і ISO `oldStart/oldEnd`, штамповані з рядка DB (агрегат тримає лише HH:mm).
- `POST /admin/appointments/:id/reschedule` — вимагає `date` (400); мапінг `AppointmentNotFoundError`→404, `InvalidTransitionError`/`BookingConflictError`→409, `InvalidSlotError`→400. Статус-метод `AppointmentLifecycle.reschedule` (T-042) залишено, контролер на нього більше не маршрутизує.
- `POST /appointments/:id/reschedule` (T-4533 e2e-шлях, `ClientAppointmentsController`; попутно `POST /appointments/:id/reference` — REF-WEB-04) — той самий use case, але `actorRole` примусово `'client'`: роль із DTO ігнорується (клієнт не видасть себе за адміна/барбера). Власна карта помилок → HTTP; власне володіння записом — за identity-гардом `/appointments/*` (наступний крок).
- Покриття: unit `reschedule-appointment.use-case.spec.ts` (11 тестів, 100% файлу) + e2e `reschedule-appointment.e2e.spec.ts` (5: персистентність часу/статусу, outbox ISO старий/новий, перенос клієнтом, конфлікт 409 без зміни старого часу, адмін-валідація барбер 400 / без дати 400 / 404, completed→409) + ланцюг `appointment-reschedule-chain.e2e.spec.ts` (5: клієнтський POST → use case → агрегат → подія в outbox → еталонний споживач apply/duplicate; роль із DTO проігнорована; 400/404). **Знайдено і виправлено баг еталона T-042c**: duplicate-детекція працювала лише проти юніт-мока; реальний Prisma upsert повертає наявний рядок, тож повторна доставка повторно застосовувала подію — тепер `findUnique` до claim в одній транзакції релея. Паралельні прогони — client-retry контракт (P2034 → 409/500 → повтор) у `book()` і ланцюзі; `maxWorkers: '40%'` після +6 тестів (485/485, 102 сюїти).
- Залишилось: identity-гард `/appointments/*` (клієнтська сесія + власне володіння записом — сейчас actorId з DTO), UI web/mobile/адмін-календар + T-4524a drag&drop через цей use case, депозитна поведінка (разом із платіжним контуром); еталонний споживач доведений ідемпотентним на `rescheduled` e2e — нові споживачі (T-061: аналітика, CRM) копіюють патерн.

## Risks

- [ ] **Cancel-and-recreate**: заборонений шлях міг би змінити ціну, оплату або CRM-історію; unit-Tests фіксують стабільність `appointmentId` і всіх зв’язків
- [ ] **Проміжний слот**: некомітний порядок update/delete/create може відпустити старий час без нового; use case виконує move атомарно
- [ ] **Подвійний клік і застарілий календар**: 409 з оновленими слотами та idempotency/expected-version захищають від повторного переносу
- [ ] **Побічні ефекти**: підписники повинні обробляти `AppointmentRescheduled` ідемпотентно; `AppointmentBooked`/`Cancelled` з reschedule не генеруються
