# T-4617 · Записатися знову з завершеного візиту

- **Stage**: M2 (phase 6) · **Tags**: frontend, scheduling · **Complexity**: middle · **Depends on**: T-042, T-072, T-032
- **StoryPoints**: 10

## What

З завершеного візиту клієнт починає новий запис на ту саму локацію, ту саму послугу і того самого барбера. Це окрема дія, не портал «усе про клієнта».

Зараз картка минулого візиту (`client-screens.md` §4) веде у відгук і нікуди далі до крісла. Повторний запис згаданий у збірній задачі кабінету T-3902 поруч із пакетами, сертифікатами і дашбордом лояльності. Власника в коді none. Мобільні деталі візиту (T-4438) відсилають повтор до замовлення магазину.

`BookAgain` створює намір, не візит:

- бере локацію, послугу і барбера з завершеного візиту;
- відкриває флоу запису на кроці слота, з цими трьома вже обраними;
- слот перевіряється заново. Старий час не копіюється;
- `AgreedPrice` нового візиту — поточна ціна каталогу, не сума минулого візиту;
- якщо барбер більше не робить послугу, не працює в локації або послуга вимкнена, флоу відкривається з тим, що ще чинне, і просить обрати решту. Тихої підміни барбера none.

Дія є на сайті в кабінеті і в застосунку в «Моїх візитах». Майбутній візит цієї кнопки не має: там уже є перенос.

## Why

Повторний візит — основне повернення в барбершоп. Клієнт, який щойно підвівся з крісла, не має заново шукати послугу і майстра. Аналітика вже хоче рахувати повторний запис. Кнопки, з якої він починається, none.

## Sources

- `docs/client-screens.md` §4 (минулі візити)
- ADR 0006 (новий снепшот ціни)
- T-042 (завершений візит), T-041 / T-053 (флоу, який приймає передзаповнення)
- products.md §3 (мої візити)

## Implementation plan

Paths:

- `apps/web/src/app/account/appointments/AppointmentCard.tsx`
- `apps/web/src/app/account/appointments/test-fixtures.ts`
- `apps/web/src/lib/api/appointment-types.ts`
- `apps/web/src/lib/api/appointments.ts`
- `apps/web/src/app/account/NextVisitCard.test.tsx`
- `apps/web/src/app/account/appointments/__tests__/card-polish.test.tsx`
- `apps/web/src/app/account/appointments/visit-dialogs.test.tsx`
- `apps/web/src/app/account/next-visit.test.ts`

Checks:

- pnpm --filter @fade/web exec jest --runTestsByPath "$PWD/apps/web/src/app/account/NextVisitCard.test.tsx" "$PWD/apps/web/src/app/account/appointments/__tests__/card-polish.test.tsx" "$PWD/apps/web/src/app/account/appointments/visit-dialogs.test.tsx" "$PWD/apps/web/src/app/account/next-visit.test.ts"

## Done

- [ ] Слайси a і b у статусі `done`
- [ ] Завершений візит дає один шлях «Записатися знову» на сайті і в застосунку
- [ ] Новий візит ніколи не успадковує стару ціну

## Risks

- [ ] **Копія візиту.** Заборонено клонувати Appointment. Інакше в календар потрапляє минулий слот і минула ціна
- [x] **Партія.** Для father-son дія повторює пакет цілком або не показується, доки флоу пакета не вміє передзаповнення. Половина пари не створюється — візит із `partyId` не дає ні наміру (`404`), ні кнопки на сайті й у застосунку

## Розмежування

- Улюблені, сертифікати, дашборд лояльності — **T-3902**. Повторного запису там більше none
- Повторне замовлення товару — **T-4471**
- Перенос існуючого візиту — **T-4533**
- Рекомендації «вам підійде інша послуга» — не тут

## QA

- `pnpm --filter @fade/web exec jest --runTestsByPath "$PWD/apps/web/src/app/account/NextVisitCard.test.tsx" "$PWD/apps/web/src/app/account/appointments/__tests__/card-polish.test.tsx" "$PWD/apps/web/src/app/account/appointments/visit-dialogs.test.tsx" "$PWD/apps/web/src/app/account/next-visit.test.ts"` exit 0
