# T-211 · Поверхні сертифікатів

- **Stage**: M4 (phase 20) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-210
- **StoryPoints**: 5

## What

`/gift` (герой, номінали з адмінки, купівля без логіну — GFT-WEB-01/02), секція «Мої сертифікати» в кабінеті (GFT-WEB-03); пред'явлення/погашення в барберському апп (GFT-BAR-01); адмін: випуск на місці, список/залишки, налаштування номіналів і строку, скасування (GFT-ADM-01…05, `admin-screens.md` §12).

## Sources

- `GFT-WEB/BAR/ADM-01…05`; `web-screens.md` §5; `admin-screens.md` §12

## Done

- [ ] Повний цикл купівлі і погашення на всіх поверхнях

## Risks

- [ ] **Міграції**: зміна схеми ламає існуючі дані — migration з backfill-планом
- [ ] **Події домену**: підписки ідемпотентні (патерн ADR 0009/0016)


## Implementation plan

- `apps/web/src/gift/` — gift card components and UI for surface presentation.
- `apps/web/src/gift/__tests__/gift-card.spec.tsx` — gift card purchase and redemption tests.
- `apps/web/src/lib/gift/` — gift card business logic used by the public page and the cabinet.

The surface primitives stay in `apps/web/src/gift/`: `packages/ui` belongs to the
designer seat and this row's seat does not own it.

Checks:
- `pnpm --filter @fade/web exec jest /Users/grisha/Projects/barbershop/platform/apps/web/src/gift/__tests__/gift-card.spec.tsx`
