---
id: T-5101
title: "Client Reminder System (SMS/Email Automated)"
status: done
sp: 5
priority: medium
category: frontend, backend
phase: 7
milestone: M2
source: "T-080 (notifications infrastructure); Twilio SMS API; SendGrid Email API"
---
# T-5101 · Client Reminder System (SMS/Email Automated)

- **Stage**: M2 (phase 7) · **Tags**: frontend, backend · **Complexity**: middle · **Depends on**: T-080
- **StoryPoints**: 5

## What

Automated SMS/email appointment reminders sent 24-48 hours before scheduled appointments. Integrates with Twilio (SMS) and SendGrid (email). Reduces no-show rate from 15-25% to 5-10%, recovering $2K-$5K/month for a busy shop.

## Why

Barber shops lose 15-25% of revenue to no-shows. Automated reminders are proven to reduce no-shows by 50%+ with minimal implementation cost. Simple to implement, immediate ROI.

## Sources

- T-080 (notifications infrastructure)
- Twilio SMS API
- SendGrid Email API

## Done

- [x] SMS reminders sent 24h before appointment
- [x] Email reminders with appointment details and reschedule link
- [x] Configurable reminder timing (12h, 24h, 48h)
- [x] Client opt-out preferences
- [x] Delivery tracking and retry on failure

## Risks

- [ ] **SMS costs**: Twilio charges per message; need budget controls
- [ ] **Spam filters**: Email reminders may land in spam without proper SPF/DKIM

## Implementation plan

- `apps/api/src/notifications/application/send-reminder.use-case.ts` — reminder orchestration logic.
- `apps/api/src/notifications/application/send-reminder.spec.ts` — tests for reminder scheduling and delivery.
- `apps/api/src/notifications/infrastructure/twilio-sms-gateway.ts` — Twilio SMS adapter.
- `apps/api/src/shared/email/sendgrid-email.sender.ts` — SendGrid email adapter (transport of the shared EmailSender port, EMAIL_PROVIDER=sendgrid).
- `apps/api/src/notifications/infrastructure/sms-sender.factory.ts` — SMS_PROVIDER selection (mailpit dev, twilio prod).
- `apps/api/src/notifications/infrastructure/prisma-reminder-preferences.ts` — ReminderPreferencesStore adapter (opt-out and channel switches).
- `apps/api/src/notifications/infrastructure/prisma-reminder-journal.ts` — ReminderJournal adapter (delivery rows in NotificationRecord).
- `apps/api/src/notifications/appointment-reminder.providers.ts` — provides SendReminder over SMS_SENDER/EMAIL_SENDER.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/notifications/application/send-reminder.spec.ts`

## Implementation notes

- apps/api/src/notifications/application/send-reminder.spec.ts
- apps/api/src/notifications/application/send-reminder.use-case.ts
- apps/api/src/notifications/appointment-reminder.providers.ts
- apps/api/src/notifications/application/send-visit-reminder.spec.ts
- apps/api/src/notifications/infrastructure/prisma-reminder-journal.ts
- apps/api/src/notifications/infrastructure/prisma-reminder-preferences.ts
- apps/api/src/notifications/infrastructure/sms-sender.factory.ts
- apps/api/src/notifications/infrastructure/twilio-sms-gateway.ts
- apps/api/src/shared/email/sendgrid-email.sender.ts

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/notifications/application/send-reminder.spec.ts` exit 0
- evidence: `apps/api/src/notifications/application/send-reminder.use-case.ts` `sha256:bae0e67f836051aa5255e8e05f0b4ba0f466ef1b8c107c68e19557f3ffd69f17`
- evidence: `apps/api/src/notifications/appointment-reminder.providers.ts` `sha256:0f57970cec5d5a1728e21fc63ec8c3af217b7a0047df0733cab291be680b84e5`
- evidence: `apps/api/src/notifications/infrastructure/prisma-reminder-journal.ts` `sha256:e24503309eea80821549fe22a2f052209820a588fb91f216fd3bb315e9648bb8`
- evidence: `apps/api/src/notifications/infrastructure/prisma-reminder-preferences.ts` `sha256:2890ad1a90a496b189c69fac5981c269783709a7a17e97f08e398b046da464ae`
- evidence: `apps/api/src/notifications/infrastructure/sms-sender.factory.ts` `sha256:66dcca749650dd052005d00429a0110fe21c743604c5c28adea9f878ca13a5e0`
- evidence: `apps/api/src/notifications/infrastructure/twilio-sms-gateway.ts` `sha256:af29f1fb944799b5583233eda4f8b226be74577ee3a427374a29ac2abfbd9874`
- evidence: `apps/api/src/shared/email/sendgrid-email.sender.ts` `sha256:226a88f10f7cda88a2aa8098aacd5673101fe53e5a59f1c0785b85d89db27f02`

