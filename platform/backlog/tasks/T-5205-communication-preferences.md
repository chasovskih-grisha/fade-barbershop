---
id: T-5205
title: "Client Communication Preference Centre"
status: todo
sp: 5
priority: high
category: notifications, frontend
phase: 7
milestone: M2
source: "T-080, T-4555, T-4570, MSG-*"
---
# T-5205 · Client Communication Preference Centre

- **Stage**: M2 (phase 7) · **Tags**: notifications, frontend · **Complexity**: middle · **Depends on**: T-080
- **StoryPoints**: 5

## What

A per-client preference centre beyond a single marketing opt-out: channel preference (SMS / email / push / in-app), quiet hours, maximum messages per week, and per-topic switches (appointment reminders vs review requests vs promotions vs win-back). Every outbound send consults the policy before leaving the queue, and the client can change preferences from a signed link in any message.

## Why

"Unsubscribe from everything" is the only control most shops offer, so the moment a client is tired of promos they also lose their appointment reminders — the messages they actually want. Topic-level preferences keep the useful channel open, cut spam complaints, and make the existing notification templates (T-4555, T-4570) deliverable rather than technically sent.

## Sources

- T-080 (push), T-4555 (centralised communications), T-4570 (notification infrastructure)
- MSG-* checklist items

## Done

- [ ] Preference record per client: channels, topics, quiet hours, weekly cap
- [ ] Send path enforces preferences before dispatch (server-side, no client trust)
- [ ] Signed, expiring preference link reachable from every message footer
- [ ] Quiet-hours and cap defer delivery instead of dropping the message
- [ ] Audit trail of preference changes with source (client, admin, default)

## Risks

- [ ] **Legal asymmetry**: appointment reminders are transactional and may fall outside marketing consent; encode this distinction explicitly
- [ ] **Delivery loss**: deferral under a weekly cap can push a reminder past the appointment; reminders bypass the cap, promos never do
- [ ] **Link security**: preference links must be signed and expiring, not guessable client IDs

## Implementation plan

- [ ] `apps/api/src/notifications/domain/preference-policy.ts` — policy value object: topic, channel, quiet hours, cap, transactional flag.
- [ ] `apps/api/src/notifications/application/check-preferences.use-case.ts` — decision (`send` / `defer` / `block`) consulted by the dispatcher.
- [ ] `apps/api/src/notifications/application/check-preferences.spec.ts` — tests: quiet hours defer, cap blocks promos but not reminders, opt-out blocks both.
- [ ] `apps/web/src/app/preferences/[token]/` — standalone preference centre reachable from message footers.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/notifications/application/check-preferences.spec.ts`
- Manual: with promos off and reminders on, a promo is blocked and a reminder is delivered
