# T-4505 · Особисті алерти засновнику

- **Stage**: M6 (phase 40) · **Tags**: devops, observability · **Complexity**: junior · **Depends on**: T-4431, T-4204, T-4404
- **StoryPoints**: 5

## What

Канал критичних алертів засновнику (T-4431 канали, окремий номер-токен): падіння API, нуль зарм оплат за день (T-4404), timeout ф-платежів, рекордна кількість помилок 5xx (T-4204). Ліміт частоти (не спам), ескалація ланцюга (якщо не відповіді). Налаштування в адмінці/конфізі.



## Implementation plan

- `packages/domain-shared/src/reputation/sentiment-alerts.ts` — Канал ескалації (SMS/месенджер) для критичних сигналів.
- `packages/domain-shared/src/reputation/__tests__/alerts.test.ts` — Proves: Канал ескалації (SMS/месенджер) для критичних сигналів.

Checks:
- `pnpm --filter @fade/domain-shared exec jest packages/domain-shared/src/reputation/__tests__/alerts.test.ts`

## QA

- `pnpm --filter @fade/domain-shared exec jest packages/domain-shared/src/reputation/__tests__/alerts.test.ts` exit 0

## Why

Дрібниця типу «не працює оплата» могла б чекати ранку — але втрачений день покупок; засновник бачить операційну життєздатність одразу.

## Sources

- observability.md; T-4431 (канал), T-4204 (алерти), T-4404 (журнал)

## Done

- [ ] Канал ескалації (SMS/месенджер) для критичних сигналів
- [ ] Ліміти частоти і ланцюг (хто ще після засновника)
- [ ] Юніт-тест: поріг 0 платежів → алерт, поріг N → не алерт

## Risks

- [ ] **Шум-звикання**: тій самій умові на день — max 2 алерти (правило dedup)
