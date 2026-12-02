---
id: T-5206
title: "Barber Skill and Certification Registry"
status: todo
sp: 5
priority: medium
category: backend, frontend
phase: 2
milestone: M1
source: "T-023 (staff), MNG-ADM-05…09, booking-flow.md"
---
# T-5206 · Barber Skill and Certification Registry

- **Stage**: M1 (phase 2) · **Tags**: backend, frontend · **Complexity**: middle · **Depends on**: T-023
- **StoryPoints**: 5

## What

Per-barber skill tags (fades, textured hair, colour, straight razor, beard sculpting, kids' cuts) with an optional certification record (issuer, date, expiry), editable in the admin staff section. Skills become a filter on the public barber list and a matching input for the booking flow, and expired certifications are flagged rather than silently trusted.

## Why

Clients increasingly pick a barber for a specific competency ("who does fades on textured hair?"), and shops currently answer that on the phone. A registry turns staff competency into something searchable, makes premium pricing for specialists defensible, and gives the AI matching track (T-051/T-052) a real input instead of a guess.

## Sources

- T-023 (staff assignments), MNG-ADM-05…09
- booking-flow.md (barber choice), barber-screens.md §3

## Done

- [ ] Skill taxonomy defined as reference data, editable by admin (not a hardcoded enum in the UI)
- [ ] Skills assigned per barber with optional certification metadata and expiry
- [ ] Public barber list filterable by skill; filter state reflected in the URL
- [ ] Expired certifications surfaced in admin with a warning, never auto-hidden from clients silently
- [ ] Booking flow prefers barbers whose skills cover the selected service

## Risks

- [ ] **Taxonomy drift**: free-text skills fragment the catalogue; enforce reference data with a controlled "add new" path
- [ ] **Fairness and ranking**: skill filters must not become an implicit ranking of staff; keep ordering neutral by default
- [ ] **Certification claims**: expiry dates may be aspirational; label unverified records as self-reported

## Implementation plan

- [ ] `apps/api/src/staff/domain/skill.entity.ts` — skill and certification value objects, expiry rule.
- [ ] `apps/api/src/staff/application/assign-skills.use-case.ts` — assign/revoke skills, validate taxonomy.
- [ ] `apps/api/src/staff/application/assign-skills.spec.ts` — tests: unknown skill refused, expiry flag, revoke keeps history.
- [ ] `apps/admin/src/app/staff/[id]/skills/` — skill editor with certification metadata.
- [ ] `apps/web/src/app/barbers/` — skill filter wired to URL state.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/staff/application/assign-skills.spec.ts`
- Manual: filtering the public list by a skill returns only barbers holding it
