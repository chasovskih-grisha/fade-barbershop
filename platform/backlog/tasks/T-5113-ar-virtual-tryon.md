---
id: T-5113
title: "AR Virtual Haircut & Beard Try-On Studio"
status: todo
sp: 13
priority: medium
category: mobile, ar
phase: 10
milestone: M2
source: "—"
---
# T-5113 · AR Virtual Haircut & Beard Try-On Studio

- **Stage**: M2 (phase 10) · **Tags**: mobile, ar · **Complexity**: senior · **Depends on**: T-5007
- **StoryPoints**: 13

## What

Augmented reality virtual try-on studio using WebGL/Three.js and MediaPipe face mesh integration in the client mobile app and web booking flow. Clients can preview 3D hairstyles and beard trims mapped live onto their face in real-time camera view.

## Why

Dramatically increases booking conversion rates. Eliminates client dissatisfaction by letting customers visualize styles before sitting in the chair. Premium differentiator for the shop.

## Implementation plan

- `apps/mobile/src/app/ar-tryon/` — AR try-on mobile screen.
- `apps/web/src/app/ar-tryon/` — AR try-on web component.
- `packages/ar-tryon/` — shared AR face mesh and 3D hairstyle library.

Checks:
- `pnpm --filter @fade/mobile exec jest apps/mobile/src/app/ar-tryon/__tests__/ar-tryon.spec.tsx`
