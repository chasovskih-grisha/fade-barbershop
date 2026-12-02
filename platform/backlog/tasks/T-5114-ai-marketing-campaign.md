---
id: T-5114
title: "AI-Driven Marketing Campaign & Social Media Content Generator"
status: todo
sp: 8
priority: medium
category: ai, marketing
phase: 20
milestone: M4
source: "—"
---
# T-5114 · AI-Driven Marketing Campaign & Social Media Content Generator

- **Stage**: M4 (phase 20) · **Tags**: ai, marketing · **Complexity**: intermediate · **Depends on**: T-080
- **StoryPoints**: 8

## What

AI-powered marketing automation pipeline that automatically selects top-rated completed haircut photos from shop visits, generates engaging Instagram/TikTok captions and hashtags using LLMs, and schedules multi-platform social media posts.

## Why

Maintains active, high-converting social media presence with zero manual marketing overhead. Increases brand visibility and drives new customer acquisition through social channels.

## Implementation plan

- `apps/api/src/acquisition-retention/application/ai-marketing-campaign.use-case.ts` — AI marketing orchestration.
- `apps/api/src/acquisition-retention/application/ai-marketing-campaign.spec.ts` — AI marketing tests.
- `apps/api/src/content-media/` — content generation and scheduling.
- `apps/web/src/app/portfolio/` — portfolio image selection.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/acquisition-retention/application/ai-marketing-campaign.spec.ts`
