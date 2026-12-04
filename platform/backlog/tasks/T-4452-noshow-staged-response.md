# T-4452 · No-show: пом'якшення по етапах

- **Stage**: M4 (phase 8) · **Tags**: backend, crm, finance · **Complexity**: middle · **Depends on**: T-160
- **StoryPoints**: 5

## What

Реакція на no-show (T-160) етапами: 1) статус + ручна дія адміна (дзвінок, повторний запис), 2) автоматика: сповіщення клієнту (вибачте/повернемось), пропозиція від нового слота, 3) фінансова політика: депозит списується за правилами (T-4402) з повним журналом. Вікно автоматики і сума — конфігурацією (T-4450 стиль), обов'язковий аудит.



## Implementation plan

- `apps/api/src/scheduling/no-show-staged-response.controller.ts` — Етапи (статус → сповіщення → пропозиція → депозит) працюють за конфігом.
- `apps/api/src/scheduling/application/no-show-staged-response.service.ts` — Повний журнал no-show (клієнт, сума, stage, хто виконав).
- `apps/api/src/reputation/domain/review-response.value-object.ts` — Тест: no-show у лімітні дні повторного запису.
- `apps/api/src/scheduling/application/no-show-staged-response.spec.ts` — Proves: Етапи (статус → сповіщення → пропозиція → депозит) працюють за конфігом.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/scheduling/application/no-show-staged-response.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/scheduling/application/no-show-staged-response.spec.ts` exit 0

## Why

No-show у перший день — збиток даних; без автоматики оператор вручну звітує по кожному, а депозитні ситуації розбираються довільне.

## Sources

- NSH-* (AC); crm README; financial T-4402 (депозит), T-160

## Done

- [ ] Етапи (статус → сповіщення → пропозиція → депозит) працюють за конфігом
- [ ] Повний журнал no-show (клієнт, сума, stage, хто виконав)
- [ ] Тест: no-show у лімітні дні повторного запису

## Risks

- [ ] **Списание без відображення**: депозит списується з явною причиною в чеках (T-4434) і журналі
