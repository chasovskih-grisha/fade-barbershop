# Web client site audit — 2026-11-30 (T-2101a)

Measured audit of `apps/web/src` against `docs/web-screens.md`, `docs/ux-guidelines.md`
and `docs/design-system.md`. Numbers are a grep of the tree on 2026-11-30, not estimates.
The audit covers the public pages named by T-2101a: home, `/locations`, `/services`,
`/barbers`, `/blog`. It writes the findings; fixes go to the owners named in §8.

## 1. Size

| Measure | Value |
|---------|------:|
| Screens (`page.tsx`) | 26 |
| Files (`*.ts` + `*.tsx`) | 774 |
| Files over 100 LOC (ADR 0019), tests included | 58 |
| Files over 100 LOC, source only | 30 |
| Largest sources | `booking/useBookingFlow.ts` 149, `lib/api/appointment-types.ts` 130, `barbers/BarbersClient.tsx` 119, `account/usePhoneChange.ts` 118, `barbers/[slug]/BarberDetailContent.tsx` 117 |

Thirty source files over the limit is the LOC gate red for `apps/web`. The largest is a
booking hook that mixes step state, validation and side effects; the fix is to split it,
not to raise the gate.

## 2. Design tokens

| Measure | Value |
|---------|------:|
| Hex colours in web sources | 0 |
| `px` literals in web sources | 64 |
| Files with a `px` literal | 46 |
| `px` literals in `app/components/home` | 43 across 27 files |
| Arbitrary `[Npx]` Tailwind values | 63 |

The colour half of the token rule holds: there are no hex literals. The sizing half
leaks, and almost all of it is on the home marketing surface — e.g. `HeroAtmosphere.tsx`
uses `w-[580px]`, `blur-[140px]`, and `ServiceCard.tsx` uses `text-[11px]`. These are
token values written as arbitrary classes; they should be tokens or `packages/ui` props.

## 3. Accessibility

| Measure | Value |
|---------|------:|
| `role=` attributes | 54 |
| `aria-*` attributes | 152 |
| `aria-live` regions | 10 |
| `<label htmlFor>` pairs | 7 |
| `aria-invalid` | 2 |
| Files using `focus-visible` | 39 |

Three findings, in order of risk:

1. **Home renders two `<h1>`.** The page composes two heading-level-one elements across
   `app/components/home`, so the document outline has no single top-level heading.
   Screen-reader heading navigation sees two competing titles. `/locations`, `/services`,
   `/barbers` and `/blog` each render one `<h1>`.
2. **Forms cannot announce a rejected field.** Only 2 `aria-invalid` and 7 `htmlFor`
   pairs exist across 774 files. A validation error is neither associated with its input
   nor announced, even though 10 `aria-live` regions already exist to carry it.
3. **Focus styling is uneven.** 39 files opt into `focus-visible`; the rest inherit the
   shared primitives, so locally built controls do not get the ring for free.

## 4. Content hierarchy and conversion

| Page | `<h1>` in the page or its parts | Notes |
|------|-------------------------------:|-------|
| Home | 2 | Two competing titles (see §3) |
| `/locations` | 1 | Card grid; map control present |
| `/services` | 1 | Price calculator mixes layout and state |
| `/barbers` | 1 | Search + portrait grid |
| `/blog` | 1 | Feed with pagination |

The CTA to booking is present on every audited page. The hierarchy problem is the home
page, where the promo sections carry their own `<h1>` instead of `<h2>`.

## 5. Loading, error and performance states

26 screens, 6 `loading.tsx`, 5 `error.tsx`. Per audited route:

| Route | `loading.tsx` | `error.tsx` |
|-------|:-------------:|:-----------:|
| Home | missing | covered by root `app/error.tsx` |
| `/locations` | present | missing |
| `/services` | missing | present |
| `/barbers` | present | present |
| `/blog` | present | missing |

Two gaps matter: the home page and `/services` block on data with no skeleton, and
`/locations` and `/blog` have no boundary of their own, so a thrown render error falls
through to the root boundary and blanks the route.

Images are in order: the source uses `next/image` (16 imports, 20 `alt` attributes); the
only raw `<img>` tags are inside tests. Four inline `style={{}}` objects remain.

## 6. Priority report

| Prio | Finding | Where |
|------|---------|-------|
| P0 | Home renders two `<h1>` — no single document title | `app/components/home` |
| P0 | Home and `/services` have no `loading.tsx` | `app/`, `app/services` |
| P0 | `/locations` and `/blog` have no `error.tsx` | `app/locations`, `app/blog` |
| P1 | 63 arbitrary `[Npx]` sizing values, 43 on home components | `app/components/home` |
| P1 | Only 2 `aria-invalid`, 7 `htmlFor` for all forms | `apps/web/src` |
| P2 | 30 source files over 100 LOC | `apps/web/src` |
| P2 | Four inline `style` objects | `apps/web/src` |

## 7. Remediation sketches

Textual wireframes; the implementing slices carry the real layout.

Home outline — one title, promos demoted:

```
[h1]  FADE — grooming studio          <- the only h1
  [h2] Hero promise + booking CTA
  [h2] Services highlight
  [h2] Promo: membership / referral / flash sale   <- each promo is an h2
```

Loading state for home and `/services` — skeleton, same box as the real content:

```
+------------------------------+
| [ skeleton hero ]            |
| [ skeleton ] [ skeleton ]    |
+------------------------------+
```

Error boundary for `/locations` and `/blog` — message plus a retry, not a blank route:

```
+------------------------------+
| Не вдалося завантажити       |
| [ Спробувати ще раз ]        |
+------------------------------+
```

## 8. Owners for the fixes

| Finding | Owner |
|---------|-------|
| Duplicate `<h1>` on home | T-2101a follow-up under the phase-30 polish; edit the home components |
| Missing loading/error states | T-4513 (empty/error/loading states), pattern from T-4825 |
| `[Npx]` sizing values on home | T-2100 (design-system polish) — add the tokens, then replace |
| `aria-invalid` and announcements | T-4510 / T-4510a (a11y harness), T-4507 (form primitives) |
| Files over 100 LOC | Split the screen, not the gate (ADR 0019) |
