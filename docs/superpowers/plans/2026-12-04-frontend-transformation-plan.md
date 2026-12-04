# FADE Frontend Transformation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver a premium, cohesive FADE frontend redesign across web/admin/mobile with shared tokens/UI, improved UX/a11y, and preserved real API behavior.

**Architecture:** Evolve the shared design system first (`@fade/design-tokens`, `@fade/ui`) then apply it through app shells and key pages (web public+booking+admin+mobile). Prefer semantic tokens/reusable primitives over page-local styling; preserve existing data hooks/API contracts.

**Tech Stack:** Next.js 15 (web/admin), Tailwind CSS, React 18, Expo Router / React Native, TypeScript, pnpm workspaces.

**Spec:** `docs/superpowers/specs/2026-12-04-frontend-transformation-design.md`

## Global Constraints
- Preserve real API integrations/business logic; no fake/mock actions.
- Keep FADE brand (Night/Bone, Ukrainian copy, 2-chair premium positioning); steel-blue remains focus/AI accent.
- No destructive git operations; commit verified work on `stage`.
- Respect accessibility: semantic structure, labels, keyboard/focus-visible, reduced motion.
- Prefer shared tokens/components; avoid unnecessary deps.

## Tasks
1. Tokens + global CSS foundation (web/admin)
2. Shared UI primitives polish (Button/Card/EmptyState)
3. Web shell + home redesign
4. Web key pages (services/locations/barbers/blog/booking/login) consistency pass
5. Admin shell/dashboard polish
6. Mobile theme + home/login redesign
7. Verify (lint/typecheck/test/build as feasible), commit, push to stage
