# T-142 · Поверхні лояльності

- **Stage**: M4 (phase 11) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-140, T-141
- **StoryPoints**: 5

## What

Кабінет/профіль: прогрес X/7 (LYL-WEB-01/MOB-01), бейдж «Безкоштовний» і нуль-оплата на візиті (LYL-WEB-03/MOB-03), скидання прогресу (LYL-WEB-04); барбер: прапорець лояльності в картці клієнта (LYL-BAR-01, опції LYL-BAR-02/03); адмін: поле лояльності на картці клієнта + корекція з причиною і логом (LYL-ADM-02/03), історія безкоштовних з роздрібною ціною для обліку (LYL-ADM-04).

## Implementation plan

- `apps/mobile/src/ui/kit-surfaces.tsx` — Усі поверхні показують коректний стан лояльності.
- `apps/api/src/feedback-surfaces/feedback-surfaces.module.ts` — Корекція логується; історія містить ціну.
- `apps/api/src/feedback-surfaces/feedback-surfaces.policy.ts` — Корекція логується; історія містить ціну.
- `apps/api/src/feedback-surfaces/public-aggregate.spec.ts` — Proves: Усі поверхні показують коректний стан лояльності.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/feedback-surfaces/public-aggregate.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/feedback-surfaces/public-aggregate.spec.ts` exit 0

## Sources

- `LYL-WEB/MOB/BAR/ADM-01…05`; AC 05 (treatment бухгалтера)

## Done

- [ ] Усі поверхні показують коректний стан лояльності
- [ ] Корекція логується; історія містить ціну

## Risks

- [ ] **Міграції**: зміна схеми ламає існуючі дані — migration з backfill-планом
- [ ] **Події домену**: підписки ідемпотентні (патерн ADR 0009/0016)

