# T-270as · Voice search shop.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend, ml · **Complexity**: middle · **Depends on**: T-270c, T-053s
- **StoryPoints**: 5

## What

Voice search for online shop:
- Voice input microphone trigger in search bar
- Speech-to-text recognition integration
- Query intent processing & normalization
- Product catalog matching
- Fallback handling for unrecognized speech

## Implementation plan

- `apps/web/src/lib/analytics/analytics-shop.ts` — Voice input works.
- `apps/web/src/lib/analytics/analytics-shop.test.ts` — Proves: Voice input works.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/lib/analytics/analytics-shop.test.ts`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/lib/analytics/analytics-shop.test.ts` exit 0

## Sources

- T-053s (quick-booking voice search)
- web audio API standards

## Done

- [ ] Voice input works
- [ ] Speech recognition works
- [ ] Query processing works
- [ ] Product matching works
- [ ] Fallback handling works

## Risks

- [ ] **Browser support**: Web Speech API compatibility across mobile and desktop browsers.
