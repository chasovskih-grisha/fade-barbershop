# FADE Frontend Transformation — Design Spec

## Summary

Perform a comprehensive redesign and refactoring of FADE's frontend across all platforms (`platform/apps/web`, `platform/apps/admin`, `platform/apps/mobile`) and shared frontend packages (`platform/packages/design-tokens`, `platform/packages/ui`). The result should feel like a premium, intentionally art-directed product for a Kyiv barbershop network ("only 2 chairs, no conveyor, precision + calm") while preserving existing business logic and real API integrations.

This is an architectural UI/UX refactor, not a cosmetic reskin.

## Goals

- Establish a distinctive, cohesive premium visual identity across web, admin, and mobile.
- Improve UX, information hierarchy, navigation, and conversion flows (especially booking).
- Build a consistent reusable design system (tokens + UI primitives + page patterns).
- Improve responsive behavior and accessibility (WCAG-minded, keyboard/focus/semantics).
- Refactor frontend code for maintainability (remove duplication/drift, clearer component structure).
- Preserve real data flows, API contracts, and business rules.
- Verify with builds/lint/typecheck/tests where available and deliver on `stage`.

## Non-goals

- No backend/business-logic redesign (except minimal frontend contract-adaptation if strictly required).
- No fake features, mock data flows, or placeholder CTA actions.
- No destructive git operations.
- No redesign of unrelated repositories.

## Context (current state)

- Monorepo frontend surfaces:
  - `platform/apps/web`: Next.js App Router public site + booking + account/login/blog/support.
  - `platform/apps/admin`: Next.js admin console (dashboard, bookings, calendar, clients, locations, services, blog, settings, etc.).
  - `platform/apps/mobile`: Expo Router RN app (home/login/location/service discovery, account entry points).
- Shared packages:
  - `platform/packages/design-tokens`: token JSON + CSS/Tailwind preset/font exports.
  - `platform/packages/ui`: shared React UI primitives (Button/Card/Field/Table/etc.).
- Brand/domain: FADE, premium private barbershop in Kyiv, Ukrainian-language product content, 2-chair studio concept, online booking.
- Existing visual foundation: dark "Night/Bone" palette, steel-blue accent for focus/AI, Tailwind preset, basic component library.

## Design Direction (selected)

**Quiet luxury / editorial craft (recommended default).**

Rationale: matches FADE's existing positioning (calm, precision, premium, no-conveyor) and current dark token foundation; allows a high-end feel without generic "startup SaaS" or loud gimmicks.

### Directional references (mood only, not to copy)

- Aesop (restraint, typography, calm premium spacing)
- Mr Porter grooming/editorial content (editorial hierarchy, confident type, premium tone)
- Murdock London / Blind Barber (barbershop craft cues, service clarity)
- Linear / Vercel dashboards (admin clarity, dense-but-clean operational UI)

### Visual principles

- Typography-led hierarchy: strong display headlines, disciplined body rhythm, clear section labels.
- Calm confidence: generous spacing, clear grids, minimal noise, deliberate contrast.
- Tactile premium surfaces: layered dark surfaces, subtle borders, controlled glow/gradient accents.
- Purposeful motion: short, soft transitions; respects reduced-motion.
- Real craft cues: geometry/line motifs, grooming details, photo-forward sections with overlays.

## Design System Changes

### Tokens (`platform/packages/design-tokens`)

- Keep FADE Night/Bone identity and semantic token approach.
- Extend tokens (without breaking existing consumers) for:
  - elevation/surface overlays (subtle card/hero/modal depth levels)
  - layout rhythm (`sectionY`, container paddings/gaps) where practical
  - radius/shape consistency (unify card/input/pill radii usage)
  - motion (durations/easing) exposed as CSS vars / Tailwind-friendly values
  - optional warm accent/gold token for premium highlights (used sparingly; not focus color)
- Ensure light-theme token mapping remains coherent (web supports theme toggle).
- Update generated CSS/tailwind preset outputs and token tests/snapshots as needed.

### Shared UI (`platform/packages/ui`)

Refactor primitives for consistency and premium defaults (preserve API where possible):
- `Button`/`IconButton`: clearer variants/sizes, consistent focus ring, loading/disabled states.
- `Card`: section/card variants (default/interactive/subtle) with consistent border/shadow behavior.
- `Field`/`TextField`/`Select`/`PhoneInput`/`OtpInput`: unified labels/help/error states, spacing, accessible semantics.
- `Badge`/`StatusPill`/`AlertBanner`/`EmptyState`/`Skeleton`: consistent status language and visuals.
- `Tabs`/`Table`/`Dialog`/`Sheet`: admin/public-friendly polish, mobile-safe spacing.
- Add small layout primitives only if they reduce duplication (e.g. `Section`, `Container`, `PageHeader`) with minimal API.

## Web Redesign (`platform/apps/web`)

### Global shell

- **Header**: refined sticky header with brand lockup, clear nav, prominent booking CTA, account/theme controls; improved mobile drawer (spacing, tap targets, active state, close behavior).
- **Footer**: richer but clean footer (brand, nav, contacts/social, legal placeholder area only if real), better visual balance.
- **Page scaffolding**: shared page header/section patterns for consistent rhythm and hierarchy.

### Home page

Replace/reshape current stacked sections into a coherent editorial funnel:
- Hero: strong value proposition ("private 2-chair studio, precision, calm"), primary booking CTA, secondary services/locations CTA, trust metrics.
- Quick booking/search panel: clearer, less noisy; direct path to booking.
- Services preview: real service highlights from data/config, clear pricing/duration.
- Brand/experience section: craftsmanship/ritual/space story with visual composition.
- Locations/social proof/masters/portfolio: concise, trustworthy, no repeated blocks.
- FAQ + final CTA: clear answers, strong close.
- Keep/adjust existing components only where they support the new system; remove redundant/low-value sections.

### Core pages

- **Services**: premium catalog layout, filters/grouping if useful, clear service cards/detail links, FAQ/CTA section, strong empty/error states.
- **Locations**: improved explorer layout (list/map balance), better cards and selection states, clear "book here" actions, mobile-friendly.
- **Barbers**: stronger profiles grid/list, filter clarity, detail pages with hierarchy and booking CTA.
- **Blog**: editorial index/article template, readable typography, metadata, related content/navigation.
- **Booking flow**: calm stepper, clearer progress/context, persistent summary, better form controls and slot/date picking UX, robust loading/empty/error states, confirmation polish; preserve URL resume/state logic and API calls.
- **Account/Login/Support/Legal/Gift/Referral/other existing pages**: align to system, improve layout/clarity, keep functionality.

### UX and content rules

- No emoji as primary UI icons; use consistent iconography (`@fade/ui` icons / SVG).
- Every CTA leads to a real route/action.
- Real data first; graceful empty states when API returns empty.
- Ukrainian copy preserved/refined for clarity and tone.

## Admin Redesign (`platform/apps/admin`)

### Shell

- Refined sidebar/header: clearer active states, grouping, compact/mobile behavior, brand consistency with FADE.
- Consistent page titles/actions/toolbars.

### Dashboard and core screens

- Dashboard: KPI cards, attention/priority strip, today's schedule/visits, quick actions; clearer visual hierarchy.
- List/detail pages (bookings, clients, barbers, locations, services, blog, settings): consistent tables/forms/cards, status pills, filters/search spacing, empty/error/loading states.
- Preserve existing routes, auth gate, data fetching, and admin actions.

### Admin visual tone

- Operational, calm, premium; less "default template".
- Dense where needed but readable (line-height, spacing, row states).

## Mobile Redesign (`platform/apps/mobile`)

- Introduce RN theme module mapped to FADE tokens (colors, spacing, radii, typography scale) to align with web identity.
- Redesign home/login/nav structure:
  - branded hero/header
  - clear location/service sections/cards
  - improved CTA hierarchy ("Book", "Devices", "Visits/Account")
  - better offline/push error banners
  - polished loading/empty/error states
- Keep Expo Router structure and existing session/startup/push/location/service logic.
- Ensure touch targets, readability, and safe-area behavior.

## Accessibility & Responsiveness

- Semantic landmarks/headings/labels across web/admin.
- Visible `focus-visible` rings with tokenized accent color.
- Keyboard-accessible nav/dialogs/menus/forms.
- Contrast-safe text and UI states in dark/light themes.
- Responsive layouts for mobile/tablet/desktop (no horizontal overflow).
- `prefers-reduced-motion` respected.

## Technical/Architecture Notes

- Prefer shared primitives/tokens over page-local one-offs.
- Keep route structure and API integrations intact unless a UX improvement requires a safe local refactor.
- Avoid unnecessary dependencies; use existing stack (Next/Tailwind/Expo/RN).
- Remove dead/duplicated styles/components only when proven unused/safe.

## Verification

Run relevant checks from `platform/` (and package-level as needed):
- `pnpm lint` (or targeted package lint)
- `pnpm typecheck`
- `pnpm test` / targeted tests for touched packages
- `pnpm build` for web/admin/mobile packages as feasible

Also perform manual code-level responsive/state review for key screens (home, services, locations, booking, admin dashboard/lists, mobile home/login).

## Risks / Mitigations

- **Risk:** broad visual refactor breaks shared UI consumers.
  - **Mitigation:** keep primitive APIs stable; update usages incrementally; run typecheck/tests.
- **Risk:** booking flow regressions.
  - **Mitigation:** preserve hook/state/URL logic; refactor presentation first.
- **Risk:** token changes cascade widely.
  - **Mitigation:** semantic token additions, minimal renames, validate key screens.
- **Risk:** mobile style drift from web.
  - **Mitigation:** central RN theme mapped to token values.

## Acceptance Criteria

- Web/admin/mobile visibly share one FADE premium design language.
- Key pages/flows redesigned (not just recolored): home, services, locations, barbers, blog, booking, account/login, admin dashboard/core lists, mobile home/login.
- Navigation and primary CTAs are clear and functional.
- Responsive layouts work on mobile/tablet/desktop widths.
- Accessibility basics are in place (focus, semantics, labels, contrast-minded styles, reduced motion).
- No fake/mock business actions introduced; existing real integrations preserved.
- Relevant checks pass (or failures documented with cause if pre-existing/environmental).
- Changes committed on `stage` and pushed to `stage`.
