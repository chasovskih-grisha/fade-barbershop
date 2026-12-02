---
id: T-5109
title: "Omnichannel Messaging Hub (WhatsApp, SMS, Telegram, iMessage)"
status: todo
sp: 8
priority: medium
category: frontend, backend
phase: 7
milestone: M2
source: "T-080 (notifications infrastructure)"
---
# T-5109 · Omnichannel Messaging Hub (WhatsApp, SMS, Telegram, iMessage)

- **Stage**: M2 (phase 7) · **Tags**: frontend, backend · **Complexity**: middle · **Depends on**: T-080
- **StoryPoints**: 8

## What

Unified customer communication hub integrating WhatsApp Business API, SMS gateways, Telegram bot, and Apple Messages for Business. Two-way messaging between clients and shop operators across preferred channels.

## Why

Meets clients on their preferred messaging channels, reducing no-shows and streamlining customer support. Critical for modern client communication expectations.

## Sources

- T-080 (notifications infrastructure)

## Done

- [ ] Unified inbox mapping multi-channel conversations to client profiles
- [ ] Automated template triggers (booking confirmation, 24h reminder, review request)
- [ ] AI-assisted quick replies for common inquiries
- [ ] Message history per client
- [ ] Platform compliance (WhatsApp policy, TCPA)

## Risks

- [ ] **Platform policies**: WhatsApp, Telegram have strict API policies
- [ ] **Compliance**: TCPA consent management for SMS

## Implementation plan

- `apps/api/src/notifications/application/omnichannel-hub.use-case.ts` — hub orchestration.
- `apps/api/src/notifications/application/omnichannel-hub.spec.ts` — hub tests.
- `apps/web/src/app/omnichannel/` — client communication UI.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/notifications/application/omnichannel-hub.spec.ts`
