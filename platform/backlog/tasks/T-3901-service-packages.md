# T-3901 · Пакети послуг

- **Stage**: M6 (phase 40) · **Tags**: backend, marketing · **Complexity**: middle · **Depends on**: T-250, T-090, T-140
- **StoryPoints**: 18

## What
Пакетні пропозиції: абонементи (5/10/20 візитів), підписки (місячна/річна), аддони (миття + стайлінг + маска), prepaid bundles (батько+син), корпоративні пакети, auto-renewal, pause/cancel policy, перехід між пакетами, PRORATE розрахунки, чеки.



## Implementation plan

- `docs/service-packages.md` — Пакетні пропозиції: абонементи (5/10/20 візитів), підписки (місячна/річна), аддони (миття + стайлінг + маска), prepaid bundles (батько+син), корпоративні пакети, auto-renewal, pause/cancel policy, перехід між….
- `agents/roles/backend-developer/domains/shop.md` — Пакетні пропозиції: абонементи (5/10/20 візитів), підписки (місячна/річна), аддони (миття + стайлінг + маска), prepaid bundles (батько+син), корпоративні пакети, auto-renewal, pause/cancel policy, перехід між….

Checks:
- `pnpm docs:validate`

## QA

- `pnpm docs:validate` exit 0

## Why
Підвищення LTV. Продаж заздалегідь. Забезпечення завантаженості. Гнучкість для клієнта.

## Sources
- docs/service-packages.md — фантом 2026-09-22: файл ніколи не існував; джерело приймається на старті задачі
- `shop.md` §Packages

## dependencies
> Слайси виділяються при старті задачі; окремі файли підзадач створюються тоді ж за потреби.
