# T-091 · Депозит 30% (ідемпотентно), статуси оплати

- **Stage**: M2 (phase 8) · **Tags**: backend, integration · **Complexity**: senior · **Depends on**: T-090
- **StoryPoints**: 8

## What

Оплата депозита при записі (30% `FinalPrice`, округлення 10 грн, політика-снепшот PAY-ADM-09): `Payment` `initiated → captured → …`, `PaymentCaptured` → booked→confirmed (точка синхронізації життєвого циклу); ідемпотентність подвійного кліку (PAY-WEB-03); помилки еквайрингу — «гроші не списані» + повтор (PAY-WEB-05/06); кабінет: статуси, чеки (PAY-WEB-01…08); `ComplimentaryVisit` (FinalPrice=0) — без Payment, підтвердження одразу (PAY-003).

## Sources

- `PAY-001…004`, `PAY-WEB-01…08`, `PAY-ADM-09`; scheduling README (точки синхронізації)

## Done

- [ ] Депозит працює end-to-end з еквайрингом
- [x] Ідемпотентність і помилкові гілки покриті тести — повторний `initiateRefund` повертає наявне повернення, збій еквайрингу стає `failed` без другого списання (`barber-cancel-settlement.spec.ts`, `refund` specs; повний API 533 набори / 2619 тестів)

## Risks

- [ ] **Еквайринг**: refund-потік верифікувати до вибору провайдера (PAY-009)
- [x] **Вебхуки**: підпис, ідемпотентність, replay — `POST /payment/webhooks/stripe` (сире тіло + HMAC, 400 на підробку, 200 на повтор/ dead-letter), крісло закриває `SettleWebhookCapture`: пізній capture після простроченого утримання не підтверджує візит, а йде в повернення

## Implementation plan

- `apps/api/src/payment/application/barber-cancel-settlement.use-case.ts` — deposit/refund settlement use-case (`initiateRefund` idempotent, acquirer-failure handling).
- `apps/api/src/payment/application/barber-cancel-settlement.spec.ts` — tests for idempotent refund and acquirer failure.

Checks:
- `pnpm --filter @fade/api exec jest /Users/grisha/Projects/barbershop/platform/apps/api/src/payment/application/barber-cancel-settlement.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest /Users/grisha/Projects/barbershop/platform/apps/api/src/payment/application/barber-cancel-settlement.spec.ts` exit 0
