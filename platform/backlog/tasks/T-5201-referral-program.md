---
id: T-5201
title: "Client Referral Program Automation"
status: todo
sp: 5
priority: high
category: growth, backend, frontend
phase: 13
milestone: M4
source: "backlog/README (рефералка), T-171, T-210"
---
# T-5201 · Client Referral Program Automation

- **Stage**: M4 (phase 13) · **Tags**: growth, backend, frontend · **Complexity**: middle · **Depends on**: T-171
- **StoryPoints**: 5

## What

Automated referral loop: each client gets a personal referral code/link, referral attribution is tracked through the public booking flow, and both sides are rewarded (for example, a free visit after three referred bookings). Covers fraud guards (same-device/same-phone dedupe, self-referral refusal) and a referral dashboard in the client cabinet.

## Why

Referrals are the cheapest acquisition channel a barbershop has: an existing client vouches for the shop, and the referred client arrives pre-qualified. Today a shop tracks referrals manually (if at all), so most are never rewarded and never repeated. Automating attribution and payout turns every loyal client into a channel with zero ad spend, and it fits the already-planned «рефералка» slice in M4.

## Sources

- backlog/README.md: M4 «рефералка»
- T-171 (client cabinet surfaces), T-210
- ADR 0015 (personal data), T-3100 (scope boundary)

## Done

- [ ] Personal referral code/link issued per client, visible in the client cabinet
- [ ] Referral attribution on public booking (code in URL and manual code entry)
- [ ] Reward issuance to referrer and referee, idempotent per referred client
- [ ] Fraud guards: self-referral refusal, duplicate-phone/device dedupe, per-client reward cap
- [ ] Referral dashboard: invited, converted, rewarded, pending

## Risks

- [ ] **Referral abuse**: fake accounts farming rewards; the caps and dedupe rules must be enforced server-side, never in the browser
- [ ] **Attribution disputes**: a client who books by phone or walk-in loses the referral; the code must survive the phone path too
- [ ] **PII**: phone numbers used for dedupe must follow ADR 0015 retention rules

## Implementation plan

- [ ] `apps/api/src/referrals/domain/referral.entity.ts` — referral aggregate: code, referrer, referee, state machine (`invited → booked → rewarded`), reward cap.
- [ ] `apps/api/src/referrals/application/issue-referral-code.use-case.ts` — issue/reuse a client's code.
- [ ] `apps/api/src/referrals/application/attribute-referral.use-case.ts` — attribute on first completed booking of the referred client; idempotent by `(referrerId, refereeId)`.
- [ ] `apps/api/src/referrals/application/referral.spec.ts` — tests: attribution is idempotent, self-referral refused, cap enforced, duplicate phone refused.
- [ ] `apps/web/src/app/(client)/cabinet/referrals/` — client-facing referral card (code, link, share sheet, progress).
- [ ] `apps/admin/src/app/referrals/` — admin list with conversion and payout states.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/referrals/application/referral.spec.ts`
- Manual: a booking made with a referral link attributes exactly once, even after retry/replay
