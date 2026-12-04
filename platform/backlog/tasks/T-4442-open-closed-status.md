# T-4442 · Public "open/closed" status

- **Stage**: M2 (phase 5) · **Tags**: backend · **Complexity**: junior · **Depends on**: T-030, T-022
- **StoryPoints**: 3

## What

Displaying "open/closed now" on public surfaces (web header, location card, date picker) based on schedule (T-023) and exceptions (T-4414): server-side calculation with location local time, update without full reload; "undefined" in case of missing data.



## Implementation plan

- `apps/api/src/locations/domain/open-status.ts` — Server-side status calculation from schedule + exceptions (UTC → local time).
- `apps/api/src/scheduling/domain/payment-status.ts` — Render in header and card; auto-update on day transition.
- `apps/api/src/scheduling/domain/waitlist-status.ts` — Test "exception today → closed".
- `apps/api/src/locations/domain/open-status.spec.ts` — Proves: Server-side status calculation from schedule + exceptions (UTC → local time).

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/locations/domain/open-status.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/locations/domain/open-status.spec.ts` exit 0

## Why

Client chooses a location: status "closed at 18:00" prevents attempting to book on a closed day (fewer errors per T-040).

## Sources

- web-screens.md; T-030 (public location data), T-022 (working hours), T-4414 (exceptions)

## Done

- [ ] Server-side status calculation from schedule + exceptions (UTC → local time)
- [ ] Render in header and card; auto-update on day transition
- [ ] Test "exception today → closed"

## Risks

- [ ] **Timezone**: client is not in location's local zone — status is built using location's zone, not client's
