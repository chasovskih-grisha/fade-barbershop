# T-053g · Error handling book.fade.com.ua

- **Stage**: M1 (phase 4) · **Tags**: frontend, ux · **Complexity**: junior · **Dependencies**: T-053c
- **StoryPoints**: 3

## What

Error handling for quick-booking:
- Network error states
- API error handling
- Slot conflict handling
- OTP validation errors
- User-friendly error messages
- Retry logic
- Error logging
- Recovery actions

## Requirement sources

- T-053c (5-step flow)
- error handling best practices
- ux-guidelines

## Implementation plan

Paths:

- `apps/web/src/app/booking/booking-retry.ts`
- `apps/web/src/app/booking/bookingApi.ts`
- `apps/web/src/app/booking/__tests__/booking-api-confirm.test.ts`
- `apps/web/src/app/booking/__tests__/booking-retry.test.ts`

Checks:

- pnpm --filter @fade/web exec jest --runTestsByPath "$PWD/apps/web/src/app/booking/__tests__/booking-api-confirm.test.ts" "$PWD/apps/web/src/app/booking/__tests__/booking-retry.test.ts"

## Done

- [ ] Network errors handled
- [x] API errors handled
- [ ] Slot conflicts handled
- [ ] OTP errors handled
- [ ] Error messages friendly
- [x] Retry logic works
- [x] Logging works
- [ ] Recovery actions work

## Risks

- [ ] **User frustration**: bad error handling may annoy

## Closed (partial, 2026-11-29)

Повтор запитів флоу запису переписано на політику `booking-retry.ts`:
`withRetry` отримує виклик, а не вже запущений проміс (раніше повтор лише
перечитував ту саму відмову), повторюються лише збої, що минають самі
(мережа, 408/425/429/5xx), а створення запису (`POST /booking/bookings`) більше
не повторюється — без ключа ідемпотентності повтор подвоював би запис.
Специфікації: `booking-retry.test.ts`, `booking-api-confirm.test.ts`.

Лишається до `done`: порожній/конфліктний слот і OTP-помилки в UI, recovery-копії.

## QA

- `pnpm --filter @fade/web exec jest --runTestsByPath "$PWD/apps/web/src/app/booking/__tests__/booking-api-confirm.test.ts" "$PWD/apps/web/src/app/booking/__tests__/booking-retry.test.ts"` exit 0
