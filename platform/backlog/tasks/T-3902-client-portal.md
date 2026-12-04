# T-3902 · Client Portal

- **Stage**: M5 (phase 30) · **Tags**: frontend, ux · **Complexity**: middle · **Depends on**: T-032, T-060, T-140
- **StoryPoints**: 15

## What
Extended client cabinet: favorite barbers/services/times, history with photos/notes/ratings, profile management (allergies, preferences), notifications (email/push/sms), loyalty dashboard, referral code, certificates, packages. Re-booking from a visit is **T-4617**, not this task.



## Implementation plan

- `docs/client-portal.md` — Extended client cabinet: favorite barbers/services/times, history with photos/notes/ratings, profile management (allergies, preferences), notifications (email/push/sms), loyalty dashboard, referral code,….
- `docs/web-cabinet-screens.md` — Extended client cabinet: favorite barbers/services/times, history with photos/notes/ratings, profile management (allergies, preferences), notifications (email/push/sms), loyalty dashboard, referral code,….

Checks:
- `pnpm docs:validate`

## QA

- `pnpm docs:validate` exit 0

## Why
Self-service reduces load on the admin. Personalization = loyalty. Full history = better service.

## Sources
- `web-cabinet-screens.md` §Extended
- docs/client-portal.md — phantom 2026-09-22: file never existed; source is accepted at task start

## Dependencies
> Slices are identified at task start; individual subtask files are created then if needed.
