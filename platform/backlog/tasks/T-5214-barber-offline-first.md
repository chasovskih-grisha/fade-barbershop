---
id: T-5214
title: "Barber Workspace Offline-First Day View"
status: todo
sp: 8
priority: medium
category: mobile, frontend
phase: 7
milestone: M2
source: "T-082, T-083 (barber screens), T-4492, offline-shell defects T-6007"
---
# T-5214 · Barber Workspace Offline-First Day View

- **Stage**: M2 (phase 7) · **Tags**: mobile, frontend · **Complexity**: senior · **Depends on**: T-082
- **StoryPoints**: 8

## What

Make the barber's day view usable with a bad connection: cache today's appointments, client notes and reference photos locally, render from cache on open, queue status changes (arrived / in progress / done) while offline, and reconcile them in order once the connection returns. Conflicts are surfaced explicitly, never silently overwritten.

## Why

A barbershop is a basement room with thick walls as often as not, and a barber who cannot see the next client or mark a visit done will fall back to paper — which means the calendar and the till disagree by evening. The screens already exist (T-082/T-083), so what is missing is the cache and the queue, not new UI.

## Sources

- T-082/T-083 (barber shell, appointment card), T-4492 (realtime)
- T-6007 (client sessions defect — same token lifetime constraint applies)

## Done

- [ ] Today's appointments, client notes and reference photos cached with an explicit "as of" timestamp
- [ ] Status changes queued offline and replayed in order, idempotent per (visit, transition)
- [ ] Conflict (someone else already changed the visit) shown to the barber with both states
- [ ] Cache cleared on sign-out; no client data left on a shared device
- [ ] Visible offline banner; nothing pretends to be live

## Risks

- [ ] **Stale decisions**: an offline "done" may contradict a cancellation; the reconcile step must be able to reject a queued change
- [ ] **Data on device**: notes and photos are personal data (ADR 0015); encrypt at rest and clear on sign-out
- [ ] **Token lifetime**: sessions expire, so "offline" is bounded by the token; document that limit instead of implying unlimited offline work

## Implementation plan

- [ ] `apps/mobile/src/lib/offline/cache.ts` — versioned local cache with "as of" metadata.
- [ ] `apps/mobile/src/lib/offline/queue.ts` — ordered, idempotent mutation queue.
- [ ] `apps/mobile/src/lib/offline/queue.spec.ts` — tests: ordered replay, idempotency, conflict rejection, cache cleared on sign-out.
- [ ] `apps/mobile/src/app/(barber)/day/` — day view rendering from cache with offline banner.

Checks:
- `pnpm --filter @fade/mobile exec jest apps/mobile/src/lib/offline/queue.spec.ts`
- Manual: airplane mode, mark a visit done, reconnect — exactly one transition reaches the server
