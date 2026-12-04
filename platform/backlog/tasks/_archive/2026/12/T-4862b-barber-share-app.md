# T-4862b · Slice: share the barber from the app

- **Stage**: M5 (phase 30) · **Tags**: frontend, ux · **Complexity**: junior · **Depends on**: T-4862, T-4867
- **StoryPoints**: 3

## What

The app barber screen opens the system share sheet with the name and the website profile URL. Cancel stays on the screen.



## Implementation plan

- `apps/web/src/lib/api/barber-onsite.ts` — The payload is the name plus the website profile URL.
- `apps/web/src/lib/api/barber-day-money.ts` — Cancel does not navigate.
- `apps/web/src/lib/api/barber-visibility.ts` — A test asserts the payload.
- `apps/web/src/lib/api/__tests__/barbers-by-studio.test.ts` — Proves: The payload is the name plus the website profile URL.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/lib/api/__tests__/barbers-by-studio.test.ts`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/lib/api/__tests__/barbers-by-studio.test.ts` exit 0

## Why

The phone is where the sheet already exists.

## Sources

- T-4862
- T-4867

## Done

- [ ] The payload is the name plus the website profile URL
- [ ] Cancel does not navigate
- [ ] A test asserts the payload

## Risks

- [ ] **An app route the recipient cannot open.** The URL is the website path

## Out of scope

- The website control (T-4862a)
