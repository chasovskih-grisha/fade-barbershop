---
id: T-5008b
title: "Zero-Downtime Database Schema Evolution: DevOps CI Linter & Deployment"
status: todo
sp: 4
priority: high
category: devops
phase: 50
milestone: M10
source: "T-5008 slice (devops)"
adr: [0005, 0014]
screens: ["admin-screens.md"]
---

# T-5008b · Zero-Downtime Database Schema Evolution: DevOps CI Linter & Deployment

- **Stage**: M10 · **Tags**: devops · **Complexity**: senior · **Depends on**: T-5008
- **StoryPoints**: 4

## QA

- `pnpm --filter @fade/api exec prisma migrate make` - generates migration without errors
- `pnpm --filter @fade/api exec prisma migrate deploy` - deploys migration without service restart
- TypeScript typecheck passes across all projects
- `pnpm build` passes across api/web/admin/mobile
- `pnpm test --filter @fade/web -- --testPathPattern=PublicShell` - runs web unit tests
- `pnpm test --filter @fade/web -- --testPathPattern=HeroAtmosphere` - runs hero page tests
- `pnpm test --filter @fade/web -- --testPathPattern=ShareBarberButton` - runs share button tests

Checks:
`pnpm test --filter @fade/web -- --testPathPattern="platform/apps/api/src/__tests__/migration.test.ts"` - runs migration.test.ts## Out of scope

## What

Automated CI migration linter using pg-meta / sqlfluff to reject unsafe DDL statements (e.g. adding NOT NULL columns without default, exclusive table locks) during pull requests, plus deployment verification scripts.

## Implementation plan

- CI migration linter workflow blocks PRs with unsafe DDL statements on production tables.
- Automated pre-migration and post-migration verification scripts integrated into deployment pipeline.
- Documentation and CI checks verified against sample migrations.

Checks:
- `pnpm test --filter @fade/web -- --testPathPattern="platform/apps/api/src/__tests__/migration.test.ts"`

## QA

- `pnpm test --filter @fade/web -- --testPathPattern="platform/apps/api/src/__tests__/migration.test.ts"` exit 0

## Done

- [ ] CI migration linter workflow blocks PRs with unsafe DDL statements on production tables
- [ ] Automated pre-migration and post-migration verification scripts integrated into deployment pipeline
- [ ] Documentation and CI checks verified against sample migrations
