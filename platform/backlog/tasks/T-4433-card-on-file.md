# T-4433 · Збережена картка (card-on-file)

- **Stage**: M2 (phase 5) · **Tags**: backend, payments, high-risk · **Complexity**: senior · **Depends on**: T-091, T-092
- **StoryPoints**: 8

## What

Збереження картки клієнта для майбутніх оплат (депозит T-4402, залишити гарантію, T-4436 express-оплата): `Safer`/зберігання через **token** платіжного провайдера з PCI-скоупно (T-3602), жодних PAN у наших DB. Керування: Add/Delete, дефолтна картка, валідація лімітів; оплата списує з токена з 3DS (опис T-4436), суперечка — провайдер.



## Implementation plan

- `apps/api/src/shared/logging/daily-file.logger.ts` — Токен картки з провайдера зберігається; PA/картка не в DB (лент-скан).
- `apps/api/src/shared/archive/file-archive.uploader.ts` — Дефолтна картка для майбутніх оплат; видалення без наслідків.
- `apps/api/src/shared/logging/daily-file.logger.rotation.spec.ts` — Proves: Токен картки з провайдера зберігається; PA/картка не в DB (лент-скан).

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/shared/logging/daily-file.logger.rotation.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/shared/logging/daily-file.logger.rotation.spec.ts` exit 0

## Why

Депозит (T-4402) і express-оплата вимагають зберігання платіжного контуру; без card-on-file нагадування «оплатіть під час запису» втрачає сенс після першого разу.

## Sources

- billing README; T-3602 (PCI/SDOH); PAY-механіка (Fonk, T-092); open decision щодо токенів #5

## Done

- [ ] Токен картки з провайдера зберігається; PA/картка не в DB (лент-скан)
- [ ] Дефолтна картка для майбутніх оплат; видалення без наслідків
- [ ] Оплата з токена (3DS fallback) тестується call-тестом провайдера

## Risks

- [ ] **Витік PAN**: гейт: процесори не приймають PAN у лог — форматування контракту для провайдера (приставка до T-3602)
- [ ] Токен після заміни картки анулюється — UI «оновіть картку»
