---
seat: qa
domain: harness
tag: qa
owns:
  - apps/web/src/app/booking/__tests__
  - apps/web/src/app/booking/__tests__/payment-step.outcomes.test.tsx
  - apps/web/src/app/booking/__tests__/success-step.test.tsx
  - apps/web/src/app/booking/__tests__/success-step.outcomes.test.tsx
  - apps/web/src/app/booking/__tests__/barber-step.photo.test.tsx.snap
  - apps/web/src/app/services/[service-slug]/**/__tests__/**
  - apps/web/src/app/components/__tests__/**
  - apps/web/src/app/barbers/__tests__/**
  - apps/web/src/app/barbers/__tests__/BarberCard.test.tsx
  - apps/web/src/app/barbers/__tests__/barber-breadcrumb.test.tsx
  - apps/web/src/app/barbers/__tests__/barber-detail.test.tsx
  - apps/web/src/app/barbers/__tests__/barber-focus-order.test.tsx
  - apps/web/src/app/barbers/__tests__/barber-profile-order.test.tsx
  - apps/web/src/app/barbers/__tests__/hero-facts.test.tsx
  - apps/web/src/app/barbers/__tests__/share-barber-button.test.tsx
  - apps/web/src/app/blog/__tests__/blog.test.tsx
  - apps/web/src/app/__tests__/**
  - mcp-indexer/
  - mcp-indexer/**/*
  - scripts/backlog-doctor.test.mjs
  - scripts/agent-gate.spec.mjs
  - backlog/tasks/_archive/**/*.md
  - backlog/tasks/_archive/README.md
  - backlog/index/m*.md
  - backlog/index/horizontal.md
  - backlog/index/m1.md
  - scripts/backlog-doctor.mjs
---
Quality assurance test harness, test fixtures, and integration test scripts for the barbershop platform including end-to-end tests, unit tests, and snapshot validation.