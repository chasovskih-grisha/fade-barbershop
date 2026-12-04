# T-4514 · Admin: консистентна оболонка на всіх сторінках (sidebar/навігація)

- **Stage**: M1 (phase 3) · **Tags**: frontend, design · **Complexity**: junior · **Depends on**: T-020, T-4507
- **StoryPoints**: 3

## What

Adminka зараз має оболонку лише на dashboard (T-020); сторінки ф2–ф5 (T-045, T-046, T-111, T-113, локації/циклон) відкриваються без спільного каркаса — none сайдбару/навігації розділів між екранами. Це: fit-render спільного `AdminLayout` на всі роути ф2–ф5, перемикач розділів (сайдбар/тема відповідно до T-4507 CLI), заголовок сторінки (title + breadcrumbs), консистентні стани (спинер завантаження у роуті не робить «стрибок»).

## Implementation plan

- `apps/web/src/app/layout.tsx` — AdminLayout використовується на всіх admin-роутах ф2–ф5 (не лише dashboard).
- `apps/admin/src/app/layout.tsx` — Навігація між розділами (сайдбар/навбар); поточний розділ підсвічено.
- `apps/web/src/app/login/layout.tsx` — Заголовок сторінки + active-навігація; юніт/e2e-тест на маршрутизацію.
- `apps/api/src/notifications/application/primitives/email-layout.spec.ts` — Proves: AdminLayout використовується на всіх admin-роутах ф2–ф5 (не лише dashboard).

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/notifications/application/primitives/email-layout.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/notifications/application/primitives/email-layout.spec.ts` exit 0

## Why

Audit помітив: оболонка існує тільки у дашборді, решта адмінки «гола». Це не просто естетика — без повторюваної навігації між розділами співробітник не може комфортно переходити Каталог ↔ Локації ↔ Записи; адмінфлоу схрещує розділи щодня. Задача важлива для консистентного admin-шела у ф2–ф5.

## Sources

- `docs/admin-screens.md` (розділи/навігація)
- `docs/design-system.md` §Компоненти (AppShell, Sidebar — якщо в `@fade/ui`)
- `docs/ux-guidelines.md` §Стани (переходи між роутами)

## Done

- [x] `AdminLayout` використовується на всіх admin-роутах ф2–ф5 (не лише dashboard)
- [x] Навігація між розділами (сайдбар/навбар); поточний розділ підсвічено
- [x] Заголовок сторінки + active-навігація; юніт/e2e-тест на маршрутизацію
