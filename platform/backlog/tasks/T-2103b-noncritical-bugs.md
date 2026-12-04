# T-2103b · Некритичні баги (10/25)

- **Stage**: M5 (phase 30) · **Tags**: frontend, quality · **Complexity**: middle · **Depends on**: T-004, T-030, T-070
- **StoryPoints**: 10

## What
Fix некритичні баги: UI glitches, edge cases, performance, a11y violations, i18n, validation errors, UX annoyances. Пріоритет P1/P2 — спринт-розподіл. Групувати по компонентах/екранах.



## Implementation plan

- `docs/testing-guidelines.md` — P1/P2 закриті ≥90%.
- Компонентні фікси.
- Smoke-тест пройдено.

Checks:
- `pnpm docs:validate`

## QA

- `pnpm docs:validate` exit 0

## Why
Накопичення дрібних багів псує UX. Системний фікс кращий за точковий. Групування економить час.

## Sources
- GitHub Issues (label: bug, не critical)
- docs/testing-guidelines.md — реальний документ з 2026-09-24 (конвенції за фактичним кодом)

## Done
- [ ] P1/P2 закриті ≥90%
- [ ] Компонентні фікси
- [ ] Smoke-тест пройдено
