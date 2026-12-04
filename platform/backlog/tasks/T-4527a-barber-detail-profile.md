# T-4527a · Barber profile and configuration (4/8)

- **Stage**: M3 (phase 14) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-023, T-4521, T-4415
- **StoryPoints**: 4

## What
Barber header: name, photo, location, status (active / planned leave T-4447 / deactivated), role. Planned leave is an `UnavailableDay`, not a presence status (ADR 0056). Schedule block — week editor (T-4415) with current changes and "self-moderation" chip. Services matrix block (T-4521) read mode with transition to editing. Deactivation: reasons and log (MNG-ADM-05 semantics). Active state of the hub in local projections.



## Implementation plan

- `apps/admin/src/app/barbers/[id]/page.tsx` — Header + schedule (read) + matrix (read) + deactivation with log.
- `apps/admin/src/app/barbers/[id]/page.test.tsx` — Proves: Header + schedule (read) + matrix (read) + deactivation with log.

Checks:
- `pnpm --filter @fade/admin exec jest apps/admin/src/app/barbers/[id]/page.test.tsx`

## QA

- `pnpm --filter @fade/admin exec jest apps/admin/src/app/barbers/[id]/page.test.tsx` exit 0

## Why
Information half: owner sees and can change barber settings. Without it, stats T-4527b are disconnected from current state (pause/deactivation distorts metrics). Extracted separately because it depends on T-4415/T-4521.

## Sources
- `docs/admin-screens.md` §2 (barber form, §2.2), §2.3 (schedule)
- `backlog/tasks/T-4521` (matrix), `T-4415` (schedule), `T-4447` (pause)
- `docs/design-system.md` §Components

## Done
- [ ] Header + schedule (read) + matrix (read) + deactivation with log
- [ ] Planned-leave interval T-4447 correctly displayed
- [ ] Transitions to editing; e2e; `pnpm docs:validate` green

### Implemented increment at 2026-11-28

Read-mode hub `apps/admin/src/app/barbers/[id]/page.tsx` → `BarberHub` → `BarberHubBody`:

- **Header.** Name/phone (`barberTitle`), `Avatar` from the barber photo, status badge
  (`barberStatusLabel`: Активний / Деактивований), «Самопогоджує графік» chip, location from the
  first `/admin/locations/:id/staff` assignment that names this barber.
- **Schedule (read).** `GET /admin/barbers/:id/availability/:locationId` grouped per weekday in
  `scheduleLines`; a missing location renders «Графік не заповнено.» instead of invented hours.
- **Matrix (read).** `locationServices` + `assignedServiceIds` (T-4521): an empty row set is the
  «all services» fallback, so the block lists every location service; otherwise only assigned names.
- **Deactivation.** The existing `POST /admin/barbers/:id/deactivate|activate` (MNG-ADM-05) toggles
  the status and reloads; editing itself stays in `/barbers` (the link "Редагувати …" is the transition).
- **States.** Skeleton while loading, `AlertBanner` + retry on failure, «Барбера не знайдено» + route
  back to the list. Tests: `[id]/page.test.tsx` (header/schedule/matrix, deactivated without location).

Still open: the deactivation **log** (no read endpoint — only POST), planned-leave intervals of T-4447
(read mode needs a `GET` for `UnavailabilityDay`, only `POST …/unavailability` exists), and e2e.
Entry point: the barber's name in `BarbersTable` now links to `/barbers/{id}` (next/link).
