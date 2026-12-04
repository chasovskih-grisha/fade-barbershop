# T-2102c · Планшети (6/16)

- **Stage**: M5 (phase 30) · **Tags**: frontend, ux · **Complexity**: middle · **Depends on**: T-030
- **StoryPoints**: 6

## What
Verify і Fix планшети (768px–1024px): landscape/portrait, split-view на iPad, адаптивні таблиці, модалки, перекриття елементів. Hybrid touch+mouse.



## Implementation plan

- `docs/responsive-guidelines.md` — Portrait/landscape пройдено.
- Split-view працює.
- Таблиці адаптивні.

Checks:
- `pnpm docs:validate`

## QA

- `pnpm docs:validate` exit 0

## Why
Планшети — проміжний популярний пристрій. iPad Safari має особливості. Адаптивні таблиці критичні для адмінки.

## Sources
- docs/responsive-guidelines.md — фантом 2026-09-22: файл ніколи не існував; джерело приймається на старті задачі
- iPad Safari / Chrome

## Done
- [ ] Portrait/landscape пройдено
- [ ] Split-view працює
- [ ] Таблиці адаптивні
