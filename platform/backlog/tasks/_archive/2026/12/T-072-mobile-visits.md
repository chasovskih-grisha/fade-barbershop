# T-072 · «Мої візити» + профіль у mobile

- **Stage**: M2 (phase 6) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-071
- **StoryPoints**: 5

## What

`client-screens.md` §4–5: сегменти візитів, картка з референсом/коментарем/розбивкою, дії за станами (оплата — гейт фази 8; перенести/скасувати з політикою депозиту PAY-WEB-07-семантика), сегмент «Черга» і екран пропозиції слота — видимі з фази 17. Профіль: вподобання, AI, лояльність (Slice 11A), реферали, відгуки, сертифікати (гейти фаз), сповіщення.

## Implementation plan

- `apps/admin/src/app/dashboard-visits.tsx` — Візити і профіль працюють; приховані секції за фазами.
- `apps/web/src/app/barber/use-barber-visits.ts` — Візити і профіль працюють; приховані секції за фазами.
- `apps/web/src/app/account/appointments/prepare-visits.ts` — Візити і профіль працюють; приховані секції за фазами.
- `apps/admin/src/app/dashboard-visits.test.tsx` — Proves: Візити і профіль працюють; приховані секції за фазами.

Checks:
- `pnpm --filter @fade/admin exec jest apps/admin/src/app/dashboard-visits.test.tsx`

## QA

- `pnpm --filter @fade/admin exec jest apps/admin/src/app/dashboard-visits.test.tsx` exit 0

## Sources

- `client-screens.md` §4–5; PAY-MOB-*, REF-MOB-*, LYL-MOB-*

## Done

- [x] Візити і профіль працюють; приховані секції за фазами

## Risks

- [ ] **Міграції**: зміна схеми ламає існуючі дані — migration з backfill-планом
- [ ] **Події домену**: підписки ідемпотентні (патерн ADR 0009/0016)

