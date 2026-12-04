# T-053m · Calendar integration book.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend, integration · **Complexity**: middle · **Depends on**: T-053c
- **StoryPoints**: 5

## What

Calendar integration for quick-booking:
- Add-to-calendar button after confirmation
- iCal (.ics) file generation
- Google Calendar integration
- Apple Calendar integration
- Outlook integration
- Calendar event details (service, barber, time, location)
- Reminder pre-configuration

## Implementation plan

- `apps/web/src/lib/calendar-links.ts` — Add-to-calendar works.
- `apps/admin/src/app/calendar/CalendarToolbar.tsx` — iCal generation works.
- `apps/admin/src/app/calendar/useAdminCalendar.ts` — Google Calendar works.
- `apps/web/src/lib/__tests__/calendar-links.test.ts` — Proves: Add-to-calendar works.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/lib/__tests__/calendar-links.test.ts`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/lib/__tests__/calendar-links.test.ts` exit 0

## Sources

- T-053 (quick-booking context)
- calendar best practices
- iCal standard

## Done

- [ ] Add-to-calendar works
- [ ] iCal generation works
- [ ] Google Calendar works
- [ ] Apple Calendar works
- [ ] Outlook works
- [ ] Event details are correct
- [ ] Reminders work

## Risks

- [ ] **Compatibility**: different calendars may handle iCal differently
