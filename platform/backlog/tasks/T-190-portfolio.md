# T-190 · Публічна галерея: згода, модерація, проекція

- **Stage**: M4 (phase 19) · **Tags**: backend · **Complexity**: senior · **Depends on**: T-050 (AI-варіанти), T-150 (фото відгуків), T-083 (фото з крісла)
- **StoryPoints**: 8

## What

Контекст `portfolio` (PRT-001…008): елементи «до/після» по барберах; **двошарова згода** (opt-in клієнта + модерація адміна PRT-002/006), відкликання згоди — миттєве приховування; статуси `pending_consent → pending_review → published/hidden`; публічна проекція — копія (патерн ADR 0015 §3); запит згоди push-ом (PRT-ADM-03, гейт фази 7).

## Implementation plan

- `apps/api/src/portfolio/domain/portfolio-item.ts` — Елемент проходить цикл згоди і модерації.
- `apps/api/src/portfolio/application/portfolio.service.ts` — Відкликання згоди ховає миттєво.
- `apps/api/src/portfolio/infrastructure/portfolio.module.ts` — Відкликання згоди ховає миттєво.
- `apps/api/src/portfolio/domain/portfolio-item.spec.ts` — Proves: Елемент проходить цикл згоди і модерації.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/portfolio/domain/portfolio-item.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/portfolio/domain/portfolio-item.spec.ts` exit 0

## Sources

- `PRT-001…008`, `PRT-ADM-01…04`; `15-public-gallery.md`; portfolio README

## Done

- [ ] Елемент проходить цикл згоди і модерації
- [ ] Відкликання згоди ховає миттєво

## Risks

- [ ] **Згода + модерація**: публікація тільки після обох (AC 15)
- [ ] **Before/after**: фіксована пара 2×1, AI-бейдж обов'язковий

