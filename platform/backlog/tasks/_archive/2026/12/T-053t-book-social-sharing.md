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

## Sources

- Marketing requirements
- OG tags standard
- UTM best practices

## Implementation plan

Paths:

- `apps/web/src/app/booking/share/BookingShare.tsx`
- `apps/web/src/app/booking/share/booking-share-links.ts`
- `apps/web/src/app/booking/steps/SuccessStep.tsx`
- `apps/web/src/app/booking/share/__tests__/booking-share-links.test.ts`
- `apps/web/src/app/booking/share/__tests__/booking-share.test.tsx`

Checks:

- pnpm --filter @fade/web exec jest --runTestsByPath "$PWD/apps/web/src/app/booking/share/__tests__/booking-share-links.test.ts" "$PWD/apps/web/src/app/booking/share/__tests__/booking-share.test.tsx"

## Done

- [ ] Share button працює
- [ ] OG tags коректні
- [ ] Social links відкриваються
- [ ] UTM parameters додаються
- [ ] Preview image генерується

## Risks

- [ ] **Platform changes**: social APIs можуть змінитися

## QA

- `pnpm --filter @fade/web exec jest --runTestsByPath "$PWD/apps/web/src/app/booking/share/__tests__/booking-share-links.test.ts" "$PWD/apps/web/src/app/booking/share/__tests__/booking-share.test.tsx"` exit 0
