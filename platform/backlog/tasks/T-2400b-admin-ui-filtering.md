# T-2400b · Фільтрація UI по ролі (5/15)

- **Stage**: M5 (phase 30) · **Tags**: frontend, ux · **Complexity**: middle · **Depends on**: T-020
- **StoryPoints**: 5

## What
Add фільтрацію екранів адмінки по ролі: менеджер бачить локації, клієнтів, статистику; барбер бачить лише свій розклад і клієнтів; супер-адмін бачить все.



## Implementation plan

- `docs/admin-screens.md` — Фільтрація налаштована.
- UI оновлено.

Checks:
- `pnpm docs:validate`

## QA

- `pnpm docs:validate` exit 0

## Why
Користувацький інтерфейс без зайвих елементів. Безпека — конфіденційні дані не відображаються.

## Sources
- ADR 0027 (рольова модель адмінки; статус **proposed** — рішення на старті задачі; джерело правди v1: identity README + AC 04)
- `admin-screens.md` §0–5

## Done
- [ ] Фільтрація налаштована
- [ ] UI оновлено
