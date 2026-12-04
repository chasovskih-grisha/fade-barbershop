# T-4502 · Асистент: eval-бенчмарк

- **Stage**: M7 (phase 28) · **Tags**: backend, api, experimental · **Complexity**: senior · **Depends on**: T-280
- **StoryPoints**: 8

## What

Евалюація якості асистента (T-280): набір сценаріїв (позитивні: правильно ідентифікований намір запису/переносу; негативні: обхід, запити поза доменом), оцінка точності класифікації і коректності дій тулів; журнал результатів у CI (поріг регресії), версіювання промтів.



## Implementation plan

- `apps/api/src/assistants/domain/assistant-conversation.ts` — Кейс-набір (>=30: happy/edge/neg) з еталонними відповідями.
- `apps/api/src/feedback/domain/competitor-benchmark.entity.ts` — Метрики (намір, дія, коректність фол) у CI з порогом.
- `apps/api/src/scheduling/application/ai-booking-assistant.use-case.ts` — Версія промтів; результи бенчмарку в репозиторії.
- `apps/api/src/assistants/domain/assistant-conversation.spec.ts` — Proves: Кейс-набір (>=30: happy/edge/neg) з еталонними відповідями.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/assistants/domain/assistant-conversation.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/assistants/domain/assistant-conversation.spec.ts` exit 0

## Why

Асистент без eval — корабель без гіроскопа; кожна зміна промту/схеми ламає поведінку непомітно — бенчмарк ловить до мержу.

## Sources

- ADR 0020; engineering-principles.md (якість); T-280 (ядро асистента)

## Done

- [ ] Кейс-набір (>=30: happy/edge/neg) з еталонними відповідями
- [ ] Метрики (намір, дія, коректність фол) у CI з порогом
- [ ] Версія промтів; результи бенчмарку в репозиторії

## Risks

- [ ] **Фол у прод**: пакетні зміни промтів тільки через CI-гейт бенчмарку (без «hotfix-промптов»)
