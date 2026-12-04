# T-4615 · Один каталог послуг

- **Stage**: M1 (phase 2) · **Tags**: backend, architecture · **Complexity**: senior · **Depends on**: T-024
- **StoryPoints**: 13

## What

Звести меню послуг до одного модуля. Зараз їх два, і вони розходяться.

- Мова і план живуть у `apps/api/src/catalog/README.md`. Папки `domain`, `application`, `infrastructure` там порожні (`.gitkeep`).
- Робочий код — у `apps/api/src/services/`: агрегат `Service`, ціни по локаціях, адмінські і публічні контролери.
- Третє меню — `apps/api/src/booking/data/services.json`. `StaticServiceRepository` віддає його на будь-яку локацію і ігнорує ціну, активність і вимкнену послугу.

Запис, сайт і адмінка мають читати один `Service` і одну `ServicePrice`. JSON-файл перестає бути джерелом меню.

## Implementation plan

- `apps/api/src/services` — Слайси a і b у статусі done.
- `apps/api/src/booking/data/services.json` — У репозиторії один агрегат Service. Другого меню в JSON none.
- `apps/admin/src/app/services/page.test.tsx` — Proves: Слайси a і b у статусі done.

Checks:
- `pnpm --filter @fade/admin exec jest apps/admin/src/app/services/page.test.tsx`

## QA

- `pnpm --filter @fade/admin exec jest apps/admin/src/app/services/page.test.tsx` exit 0

## Why

Гість може побачити послугу, якої в адмінці вже none, або ціну, якої локація не ставить. Два каталоги неможливо узгодити зміною прайсу. Поки папка `catalog` порожня, матриця покриття описує план, а не код.

## Sources

- `apps/api/src/catalog/README.md`; `docs/ubiquitous-language.md` (Service, Price, AgreedPrice)
- ADR 0006 (ціна нового запису береться з каталогу в момент бронювання)
- coverage-matrix, прогалини 1 і 2
- T-024 (поведінка цін; цей Epic не замінює її)

## Done

- [ ] Слайси a і b у статусі `done`
- [ ] У репозиторії один агрегат `Service`. Другого меню в JSON none
- [ ] `pnpm docs:validate` зелений

## Risks

- [ ] **Перейменування ламає імпорти.** Маршрути HTTP лишаються тими самими. Міняється модуль, не контракт клієнтів
- [ ] **Вже заброньовані візити.** Злиття не переписує `AgreedPrice`. Інваріант «ціна змінилася — старі візити ні» лишається за T-024

## Розмежування

- Редактор цін, попередження адміна, події `PriceChanged` — **T-024**
- Категорії послуг — **T-4412**
- Сторінки `/services/{slug}` — **T-250**
