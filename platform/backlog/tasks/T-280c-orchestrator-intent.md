# T-280c · Оркестратор + класифікація наміру (Slice 3/4)

- **Stage**: M7 (phase 28) · **Tags**: backend, high-risk · **Complexity**: senior · **Depends on**: T-280b
- **StoryPoints**: 5

## What

Slice 2/4 батьківської T-280: оркестратор з класифікацією наміру в домені (не в LLM), роль-наслідування і підтвердження критичних дій (ASSIST-005/006).



## Implementation plan

- `apps/api/src/scheduling/application/book-again-intent.ts` — Оркестратор класифікує намір у домені (юніт-Tests без LLM).
- `apps/api/src/scheduling/application/book-again-intent.fakes.ts` — Роль-наслідування і підтвердження критичних дій (ASSIST-005/006) працюють.
- `apps/api/src/scheduling/application/book-again-intent.spec.ts` — Proves: Оркестратор класифікує намір у домені (юніт-Tests без LLM).

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/scheduling/application/book-again-intent.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/scheduling/application/book-again-intent.spec.ts` exit 0

## Why

Архітектурні рішення мульти-агентного шару — тут. Гейт: не починати без рев'ю ADR 0020 засновником (фіксація в T-280).

## Sources

- ADR 0020 (оркестратор, намір у домені)
- AC `24-assistants.md` (ASSIST-005/006)

## Done

- [ ] Оркестратор класифікує намір у домені (юніт-Tests без LLM)
- [ ] Роль-наслідування і підтвердження критичних дій (ASSIST-005/006) працюють
- [ ] Рев'ю ADR 0020 пройдене перед стартом (фіксація в журналі)

## Risks

- [ ] **Намір в LLM замість домену**: непередбачуваність — класифікація тільки в домені

## dependencies

- T-280d (ACL LlmClient + інструменти)
