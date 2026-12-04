# T-053t · Social sharing fade.com.ua/booking

- **Stage**: M5 (phase 23) · **Tags**: frontend, marketing · **Complexity**: junior · **Depends on**: T-053c
- **StoryPoints**: 3

## What

Social sharing для quick-booking:
- Share button на підтвердженні
- OG tags (Open Graph)
- Social media deep links (Facebook, Instagram, Telegram)
- UTM-parameters на shared links
- Share preview image

## Implementation plan

- `apps/web/src/app/account/appointments/book-again.ts` — Share button працює.
- `apps/web/src/app/account/appointments/__tests__/book-again-button.test.tsx` — Proves: Share button працює.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/app/account/appointments/__tests__/book-again-button.test.tsx`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/app/account/appointments/__tests__/book-again-button.test.tsx` exit 0

## Sources

- Marketing requirements
- OG tags standard
- UTM best practices

## Done

- [ ] Share button працює
- [ ] OG tags коректні
- [ ] Social links відкриваються
- [ ] UTM parameters додаються
- [ ] Preview image генерується

## Risks

- [ ] **Platform changes**: social APIs можуть змінитися
