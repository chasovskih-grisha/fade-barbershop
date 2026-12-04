# T-4102 · Referral engine

- **Stage**: M6 (phase 40) · **Tags**: backend, marketing, integration · **Complexity**: middle · **Dependencies**: T-220, T-140, T-3100
- **StoryPoints**: 15

## What
Referral program: multi-tier (friend of friend = L2), unique codes/links/QR, rewards (cash/bonuses/certificates/services), fraud prevention (self-referral detection, IP/device fingerprint, min spend), tracking (attribution, conversion funnel), leaderboard, payouts (auto/manual), A/B test rewards, integration with loyalty (T-140).



## Implementation plan

- `apps/api/src/retention/domain/vip-referral-engine.entity.ts` — Referral program: multi-tier (friend of friend = L2), unique codes/links/QR, rewards (cash/bonuses/certificates/services), fraud prevention (self-referral detection, IP/device fingerprint, min spend), tracking….
- `apps/api/src/referrals/domain/referral-state.ts` — Referral program: multi-tier (friend of friend = L2), unique codes/links/QR, rewards (cash/bonuses/certificates/services), fraud prevention (self-referral detection, IP/device fingerprint, min spend), tracking….
- `apps/api/src/referrals/domain/referral-events.ts` — Referral program: multi-tier (friend of friend = L2), unique codes/links/QR, rewards (cash/bonuses/certificates/services), fraud prevention (self-referral detection, IP/device fingerprint, min spend), tracking….
- `apps/api/src/referrals/domain/referral-state.spec.ts` — Proves: Referral program: multi-tier (friend of friend = L2), unique codes/links/QR, rewards (cash/bonuses/certificates/services), fraud prevention (self-referral….

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/referrals/domain/referral-state.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/referrals/domain/referral-state.spec.ts` exit 0

## Why
Viral growth. Cheapest acquisition. Social proof. Gamification.

## Requirement sources
- docs/referral-engine.md — phantom 2026-09-22: file never existed; source accepted at task start
- `referrals.md` §Advanced

## Dependencies
> Slices allocated at task start; separate subtask files created then if needed.
