# T-4724a · Specify the profile device row

- **Stage**: M1 (phase 3) · **Tags**: frontend, ux · **Complexity**: junior · **Depends on**: T-4724
- **StoryPoints**: 2

## What

Add the row to `docs/web-cabinet-screens.md` §2, under the account section, and point `docs/client-screens.md` §5 at it.

- Channel of the current session, «Цей пристрій», link to the devices screen.
- «Ще {N}» only when N is loaded and greater than zero.
- Load error: the link remains, the count is absent.
- No revoke on this row.

## Why

The devices screens exist. The profile spec does not mention them, so they stay undiscoverable.

## Sources

- T-4724
- `docs/web-cabinet-screens.md` §2
- `docs/client-screens.md` §5

## Done

- [x] §2 describes the row, the count, and the error
- [x] §5 points at §2
- [x] `pnpm docs:validate` reports no new error from these files

## Risks

- [ ] **A device manager in the spec.** The devices pages keep their own description

## Implementation plan

- `apps/web/src/app/account/ThisDeviceRow.tsx` — «Цей пристрій» row with the channel, the devices link and «Ще {N}» only when loaded and > 0.
- `apps/web/src/app/account/useThisDevice.ts` — load failure keeps the link and drops the count; the row never revokes.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/app/account/this-device.test.tsx`
