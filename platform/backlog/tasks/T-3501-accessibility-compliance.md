# T-3501 · Доступність (a11y)

- **Stage**: M5 (phase 30) · **Tags**: frontend, quality, high-risk · **Complexity**: senior · **Depends on**: T-004, T-030, T-070
- **StoryPoints**: 18

## What
WCAG 2.1 AA аудит і виправлення: семантична HTML, ARIA, контраст 4.5:1, фокус-ордер, skip links, alt text, форми (labels, errors, instructions), модалки (trap focus), live regions, screen reader тестування (NVDA/VoiceOver), автоматизовані a11y Tests (axe-core в CI).



## Implementation plan

- `docs/accessibility.md` — WCAG 2.1 AA аудит і виправлення: семантична HTML, ARIA, контраст 4.5:1, фокус-ордер, skip links, alt text, форми (labels, errors, instructions), модалки (trap focus), live regions, screen reader тестування….

Checks:
- `pnpm docs:validate`

## QA

- `pnpm docs:validate` exit 0

## Why
Юридична вимога (ЄС/UA). Інклюзивність = більша аудиторія. SEO бонус. Репутація бренду.

## Sources
- WCAG 2.1 AA
- docs/accessibility.md — фантом 2026-09-22: файл ніколи не існував; джерело приймається на старті задачі
- axe-core / Lighthouse

## dependencies
> Слайси виділяються при старті задачі; окремі файли підзадач створюються тоді ж за потреби.
