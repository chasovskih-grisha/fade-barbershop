# T-4870b · Slice: names on the app barber card and screen

- **Stage**: M5 (phase 30) · **Tags**: mobile, a11y · **Complexity**: junior · **Depends on**: T-4870, T-4866, T-4867
- **StoryPoints**: 3

## What

The app card’s accessible name is the person’s name plus the studio when the studio is shown. Book and share on the screen include the person’s name.

## Why

A row of identical «Записатися» buttons does not say who.

## Sources

- T-4870
- T-4866
- T-4867

## Done

- [x] The card name includes the person
- [x] Book and share names include the person
- [x] A test reads the names

## Risks

- [ ] **A name longer than the visible label.** The visible label stays the name. The accessible name may add the studio

## Out of scope

- The website names (T-4870a)

## Implementation plan

Paths:
- apps/mobile/src/components/BarberCard.tsx
- apps/mobile/src/components/BarberCard.test.tsx
- apps/mobile/src/app/(client)/barbers/[slug]/page.tsx
- apps/mobile/src/app/(client)/barbers/[slug]/page.test.tsx

Checks:
- pnpm --filter mobile exec jest --testPathPattern apps/mobile/src/components/BarberCard.test.tsx
- pnpm --filter mobile exec jest --testPathPattern "apps/mobile/src/app/\(client\)/barbers/\[slug\]/page\.test\.tsx"

## QA

- `pnpm --filter mobile exec jest --testPathPattern apps/mobile/src/components/BarberCard.test.tsx` exit 0
- `pnpm --filter mobile exec jest --testPathPattern "apps/mobile/src/app/\(client\)/barbers/\[slug\]/page\.test\.tsx"` exit 0
