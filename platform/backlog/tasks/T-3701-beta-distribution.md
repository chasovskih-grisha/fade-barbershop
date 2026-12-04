# T-3701 · Beta Distribution

- **Stage**: M6 (phase 40) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-3700
- **StoryPoints**: 12

## What
Beta channel: TestFlight (iOS) / Play Console Internal/Closed Testing (Android), tester groups (internal / VIP clients), automated build from CI (fastlane), feedback collection (built-in form), crash-free sessions > 99.5%, automated release notes from commits.



## Implementation plan

- `docs/beta-distribution.md` — Beta channel: TestFlight (iOS) / Play Console Internal/Closed Testing (Android), tester groups (internal / VIP clients), automated build from CI (fastlane), feedback collection (built-in form), crash-free sessions >….

Checks:
- `pnpm docs:validate`

## QA

- `pnpm docs:validate` exit 0

## Why
Early bug detection. Feedback from real users. Safe release.

## Sources
- docs/beta-distribution.md — phantom 2026-09-22: file never existed; source is accepted at task start
- fastlane

## dependencies
> Slices are carved out at task start; separate subtask files are created then if needed.
