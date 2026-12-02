---
id: T-5111
title: "AI-Powered Voice Booking & Conversational Phone Assistant"
status: todo
sp: 13
priority: medium
category: ai, voice
phase: 9
milestone: M10
source: "—"
---
# T-5111 · AI-Powered Voice Booking & Conversational Phone Assistant

- **Stage**: M10 (phase 9) · **Tags**: ai, voice · **Complexity**: senior · **Depends on**: T-080, T-5015
- **StoryPoints**: 13

## What

Real-time conversational voice AI agent using Twilio Voice and OpenAI Realtime API / Whisper & TTS to handle incoming phone calls. Answers booking inquiries, confirms appointments, and handles shop FAQs automatically 24/7. Captures after-hours bookings and reduces front-desk phone interruption load.

## Why

Captures after-hours bookings reduces missed opportunities. Reduces front-desk phone interruptions during peak hours. AI agent handles routine inquiries while escalating complex calls to human operators.

## Why it matters

24/7 booking availability. Reduced front-desk load. Captures revenue that would otherwise be lost to unanswered phones.

## Implementation plan

- `apps/api/src/voice/application/voice-booking.use-case.ts` — voice booking orchestration.
- `apps/api/src/voice/infrastructure/twilio-voice-adapter.ts` — Twilio Voice integration.
- `apps/api/src/voice/infrastructure/openai-realtime.ts` — OpenAI Realtime API integration.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/voice/application/voice-booking.spec.ts`
