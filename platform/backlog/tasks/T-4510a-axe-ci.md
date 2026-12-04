# T-4510a · axe-core у CI + lang/структурна a11y (3/8)

- **Stage**: M1 (phase 3) · **Tags**: frontend, quality · **Complexity**: senior · **Depends on**: T-030, T-004
- **StoryPoints**: 3

## What
`axe-core` автоматично прогоняється на публічних сторінках (web) у CI (Playwright-крок або окремий скрипт); поріг — 0 критичних/серйозних. Fix структурні знахідки: `<html lang="uk">` (в адмінці зараз `en`), heading-порядок, label/aria, семантичні ролі. Правила в `docs/ux-guidelines.md` уже зафіксовані — ця задача робить їх гейтом.



## Implementation plan

- `docs/ux-guidelines.md` — axe-прогон у CI на публічних сторінках, 0 критичних/серйозних.
- `docs/review-checklist.md` — lang="uk" у web і admin; структурні знахідки виправлені.

Checks:
- `pnpm docs:validate`

## QA

- `pnpm docs:validate` exit 0

## Why
T-3501 (повний WCAG) стоїть у M5 — після запуску. Щоб ф2–ф3 екрани не накопичували a11y-борг, потрібен безперервний гейт з початку роботи з екранами. Лінгвістичні помилки (`lang="en"` на українському UI) — найдешевше виправлення, але РА маркет не читає скріншоти.

## Sources
- `docs/ux-guidelines.md` §Доступність (lang=uk, aria, семантика)
- `docs/review-checklist.md` §UI
- axe-core (пакет у `apps/web` devDeps); `apps/web`, `apps/admin` layout

## Done
- [ ] axe-прогон у CI на публічних сторінках, 0 критичних/серйозних
- [ ] `lang="uk"` у web і admin; структурні знахідки виправлені
- [ ] Правила зафіксовані в `ux-guidelines.md` (як гейт, разом з T-3501)
## Risks

- [ ] axe знаходить багато дрібниць — поріг обмежити до крит/серйозних (не «всі»)
