// Locations page — Premium redesign.
// Two states: zero-location "coming soon" experience and full location browsing.
// Shares the global design-tokens palette, uses conditional rendering, and
// never fabricates addresses or opening dates.
// T-4824: night-system guard — only design-token-backed classes used.

import { Metadata } from 'next'
import { pageMetadata } from '@/lib/metadata'
import { getLocations } from '@/lib/api/locations'
import { LocationBreadcrumb } from './LocationBreadcrumb'
import { LocationsExplorer } from './LocationsExplorer'
import { LocationNetworkStandard } from './LocationNetworkStandard'
import { BOOKING_OPENS_SOON_TEXT } from '@/lib/booking-availability'

const MAX_WIDTH = 1440

export const metadata: Metadata = pageMetadata({
  title: 'Локації — Fade',
  description:
    'Студії Fade: адреси, години роботи, послуги та онлайн-запис. Будьмо першими, хто відвістить нову локацію.',
  path: '/locations',
})

export default async function LocationsPage() {
  const result = await getLocations()
  const locations = result.state === 'ok' ? result.data : []

  // ── Zero-location "coming soon" state ──────────────────────────
  if (locations.length === 0) {
    return (
      <div className="mx-auto max-w-[MAX_WIDTH] px-4 py-24 md:py-32">
        <div className="text-center">
          {/* Decorative accent line — using border token */}
          <div className="inline-block mt-6 rounded-full h-px border-strong/80" />

          <h1 className="font-display text-display text-fg text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
            Найближча студія — у розробці
          </h1>

          <p className="text-2xl md:text-3xl lg:text-4xl text-textFgSecondary mb-8">
            Ми підготовлюємося до відкриття першої фізичної локації.
            Скороше увімкнемо онлайн-запис.
          </p>

          {/* CTA buttons — neutral token palette */}
          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="/blog"
              className="rounded-pill border border-line bg-surface-raised px-8 py-3 text-bodyLg font-medium text-fg transition-colors hover:text-textFg"
            >
              Читати блог
            </a>
            <a
              href="/"
              className="rounded-pill border border-line px-8 py-3 text-bodyLg font-medium text-fg transition-colors hover:text-fg"
            >
              Перейти на головну
            </a>
          </div>

          {/* Elegant storytelling tagline */}
          <p className="mt-8 text-xl text-textFgSecondary">
            «Простор винятковоїestableтика, де час належить тільки вам.»
          </p>
        </div>
      </div>
    )
  }

  // ── Full locations state ───────────────────────────────────────
  return (
    <div className="mx-auto max-w-[MAX_WIDTH] px-4 py-24 md:py-32">
      <div className="flex flex-col gap-10">
        <LocationBreadcrumb />

        <header className="flex flex-col gap-6 border-b border-line pb-8 md:pb-12">
          <div className="inline-flex items-center gap-2 rounded-pill border border-line px-4 py-2 text-caption font-semibold uppercase text-fg-muted w-fit bg-surface">
            Приватні студії мережі FADE
          </div>

          <h1 className="font-display text-display text-fg text-3xl md:text-4xl lg:text-5xl font-bold leading-none">
            Наші локації
          </h1>

          <p className="max-w-2xl text-bodyLg text-fg-secondary">
            Камерні студії на два крісла. Жодних черг і галасу — лише ідеальна
            геометрія стрижки та розкіш тиші.
          </p>
        </header>

        {/* Network promise — why choose Fade studios */}
        <LocationNetworkStandard />

        <LocationsExplorer locations={locations} />
      </div>
    </div>
  )
}