# T-191 · Поверхні галереї

- **Stage**: M4 (phase 19) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-190
- **StoryPoints**: 5

## What

Сайт: галерея на `/barbers/{slug}`, мініатюри на `/barbers` (PRT-WEB-01…03), блок соціального доказу на головній (§0 — увімкнеться автоматично); mobile: вкладка «Роботи» у флоу запису (PRT-MOB-01); барбер: «Add до галереї» після візиту зі згодою в кріслі (PRT-BAR-01…03).

## Implementation plan

- `apps/mobile/src/ui/kit-surfaces.tsx` — Публічні сторінки показують опубліковане з модерацією.
- `apps/api/src/feedback-surfaces/feedback-surfaces.module.ts` — Публічні сторінки показують опубліковане з модерацією.
- `apps/api/src/feedback-surfaces/feedback-surfaces.policy.ts` — Публічні сторінки показують опубліковане з модерацією.
- `apps/api/src/feedback-surfaces/public-aggregate.spec.ts` — Proves: Публічні сторінки показують опубліковане з модерацією.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/feedback-surfaces/public-aggregate.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/feedback-surfaces/public-aggregate.spec.ts` exit 0

## Sources

- `PRT-WEB/MOB/BAR-01…03`; `web-screens.md` §0/4; `barber-screens.md` §6

## Done

- [ ] Публічні сторінки показують опубліковане з модерацією

## Risks

- [ ] **Міграції**: зміна схеми ламає існуючі дані — migration з backfill-планом
- [ ] **Події домену**: підписки ідемпотентні (патерн ADR 0009/0016)

