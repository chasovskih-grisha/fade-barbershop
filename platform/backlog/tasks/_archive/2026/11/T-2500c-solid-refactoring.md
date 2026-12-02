# T-2500c · SOLID Refactor (8/40)

- **Stage**: M6 (phase 40) · **Tags**: backend, architecture, solid · **Complexity**: senior · **Depends on**: T-004, T-012, T-021
- **StoryPoints**: 8

## What
Застосувати SOLID принципи: Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, Dependency Inversion. Переробити класи на інтерфейси, Add інверію залежностей, усунути прямі dependencies від конкретних реалізацій.

## Why
SOLID забезпечує гнучку, підтримувану архітектуру. Інтерфейси замість конкретних класів. Інверія залежностей для тестування.

## Sources
- docs/solid-principles.md — фантом 2026-09-22: файл ніколи не існував; джерело приймається на старті задачі
- `docs/engineering-principles.md`
- Тестові дані з T-2104a

## Done
- [x] Інтерфейси створені — `NotificationJournal` живе в application, поруч із `PushSender`/`DevicePushTokens`
- [x] dependencies інвертовані — обидва адаптери черги залежать від портів, модуль зв'язує їх токенами
- [x] Принципи застосовані — DIP/ISP для каналу черги; решта боргу (T-2500f, шаблони) поза слайсом

## Implementation plan

Slice: the waitlist channel adapters. `waitlist-offer-notifier.ts` and
`waitlist-offer-push-notifier.ts` import concrete infrastructure
(`ExpoPushSender`, `PrismaDevicePushTokens`, `PrismaJournal`) from the
application layer, and the journal interface is declared inside its Prisma
adapter. The ports already exist for push (`PushSender`, `DevicePushTokens`);
the journal port moves to the application layer, the notifiers depend on the
ports, and the module binds the ports to the adapters. Remaining DIP debt
(e.g. `renderEmailTemplate` imported by templates, `T-2500f` API redesign) is
not part of this slice and stays in the row's follow-ups.

Paths:
- apps/api/src/notifications/application/notification-journal-ports.ts
- apps/api/src/notifications/application/waitlist-offer-notifier.ts
- apps/api/src/notifications/application/waitlist-offer-push-notifier.ts
- apps/api/src/notifications/application/waitlist-offer-notifier.spec.ts
- apps/api/src/notifications/infrastructure/journal.ts
- apps/api/src/notifications/notifications.tokens.ts
- apps/api/src/notifications/notifications.providers.ts

Checks:
- pnpm --filter api exec jest --testPathPattern "apps/api/src/notifications/application/waitlist-offer-notifier.spec.ts"

## Implementation notes

- apps/api/src/notifications/application/notification-journal-ports.ts
- apps/api/src/notifications/application/waitlist-offer-notifier.spec.ts
- apps/api/src/notifications/application/waitlist-offer-notifier.ts
- apps/api/src/notifications/application/waitlist-offer-push-notifier.ts
- apps/api/src/notifications/infrastructure/journal.ts
- apps/api/src/notifications/notifications.providers.ts

## QA

- `pnpm --filter api exec jest --testPathPattern "apps/api/src/notifications/application/waitlist-offer-notifier.spec.ts"` exit 0
